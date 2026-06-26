"""
Cloud Fashion — Referral Reward Engine

Triggered when a referee completes a qualifying action (signup or first paid order).
Walks up to 4 levels of the referral chain and credits each ancestor's wallet.

    referee
      └─ referred_by (Level 1: direct referrer)
            └─ referred_by (Level 2)
                  └─ referred_by (Level 3)
                        └─ referred_by (Level 4)
"""
from decimal import Decimal

from django.db import transaction

from core.models import Profile, ReferralReward, ReferralSettings, Wallet, WalletTransaction

MAX_REFERRAL_LEVELS = 4


def get_referral_settings() -> ReferralSettings:
    settings_obj, _ = ReferralSettings.objects.get_or_create(pk=1)
    return settings_obj


@transaction.atomic
def process_referral_rewards(referee: Profile) -> list[ReferralReward]:
    """
    Walk up the referral chain from `referee` and pay out rewards to each
    ancestor up to MAX_REFERRAL_LEVELS, skipping any level already paid for
    this referee (idempotent thanks to the unique_together constraint).
    """
    settings_obj = get_referral_settings()
    rewards_created: list[ReferralReward] = []

    current = referee.referred_by
    level = 1

    while current is not None and level <= MAX_REFERRAL_LEVELS:
        amount = settings_obj.reward_for_level(level)

        if amount > 0:
            reward, created = ReferralReward.objects.get_or_create(
                referrer=current,
                referee=referee,
                level=level,
                defaults={"amount": amount},
            )
            if created:
                _credit_wallet(
                    profile=current,
                    amount=amount,
                    source="referral_reward",
                    description=f"Level {level} referral reward — {referee.user.get_full_name() or referee.user.username} joined",
                )
                rewards_created.append(reward)

        current = current.referred_by
        level += 1

    return rewards_created


def _credit_wallet(profile: Profile, amount: Decimal, source: str, description: str) -> WalletTransaction:
    wallet, _ = Wallet.objects.get_or_create(profile=profile)
    wallet.balance += amount
    wallet.save(update_fields=["balance"])

    return WalletTransaction.objects.create(
        wallet=wallet,
        txn_type="credit",
        source=source,
        amount=amount,
        description=description,
    )


def get_referral_tree(profile: Profile, max_depth: int = MAX_REFERRAL_LEVELS) -> dict:
    """
    Build a nested dict representing the referral tree rooted at `profile`,
    for rendering in the Referral Dashboard / Referral Tree view.
    """
    def build(node: Profile, depth: int) -> dict:
        children = []
        if depth < max_depth:
            for child in node.direct_referrals.all():
                children.append(build(child, depth + 1))
        return {
            "id": node.id,
            "name": node.user.get_full_name() or node.user.username,
            "referral_code": node.referral_code,
            "level": depth,
            "children": children,
        }

    return build(profile, 0)


def get_referral_counts_by_level(profile: Profile, max_depth: int = MAX_REFERRAL_LEVELS) -> dict[int, int]:
    """Returns {1: count_at_level_1, 2: count_at_level_2, ...} for dashboard stat chips."""
    counts = {lvl: 0 for lvl in range(1, max_depth + 1)}
    frontier = [profile]

    for level in range(1, max_depth + 1):
        next_frontier = []
        for node in frontier:
            children = list(node.direct_referrals.all())
            next_frontier.extend(children)
        counts[level] = len(next_frontier)
        frontier = next_frontier
        if not frontier:
            break

    return counts
