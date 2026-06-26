"""
Cloud Fashion — Core Models
Django + PostgreSQL backend for the jewellery e-commerce platform.
"""
import uuid
from decimal import Decimal

from django.conf import settings
from django.db import models
from django.utils import timezone


# ──────────────────────────────────────────────────────────────────
# USER / PROFILE
# ──────────────────────────────────────────────────────────────────

class Profile(models.Model):
    """Extends the built-in auth user with jewellery-store-specific fields."""
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    phone = models.CharField(max_length=15, blank=True)

    # Referral linkage — each profile optionally has the profile that referred them.
    referred_by = models.ForeignKey(
        "self", null=True, blank=True, on_delete=models.SET_NULL, related_name="direct_referrals"
    )
    referral_code = models.CharField(max_length=20, unique=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} ({self.referral_code})"


class Address(models.Model):
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name="addresses")
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=15)
    line1 = models.CharField(max_length=200)
    line2 = models.CharField(max_length=200, blank=True)
    city = models.CharField(max_length=80)
    state = models.CharField(max_length=80)
    pincode = models.CharField(max_length=10)
    is_default = models.BooleanField(default=False)


# ──────────────────────────────────────────────────────────────────
# CATALOG
# ──────────────────────────────────────────────────────────────────

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.SET_NULL, related_name="children")
    image = models.ImageField(upload_to="categories/", blank=True, null=True)

    class Meta:
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name


class Collection(models.Model):
    """Promotional groupings like Bridal Collection, Festival Collection, etc."""
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    banner_image = models.ImageField(upload_to="collections/", blank=True, null=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    MATERIAL_CHOICES = [
        ("gold", "Gold"),
        ("silver", "Silver"),
        ("platinum", "Platinum"),
        ("diamond", "Diamond"),
    ]
    OCCASION_CHOICES = [
        ("bridal", "Bridal"),
        ("festival", "Festival"),
        ("daily", "Daily Wear"),
        ("gifting", "Gifting"),
    ]

    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    sku = models.CharField(max_length=40, unique=True)
    description = models.TextField()

    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    collections = models.ManyToManyField(Collection, blank=True, related_name="products")

    material = models.CharField(max_length=20, choices=MATERIAL_CHOICES)
    occasion = models.CharField(max_length=20, choices=OCCASION_CHOICES, blank=True)
    weight_grams = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)

    price = models.DecimalField(max_digits=10, decimal_places=2)
    discount_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    stock_quantity = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    avg_rating = models.DecimalField(max_digits=3, decimal_places=2, default=Decimal("0.00"))
    review_count = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["category"]),
            models.Index(fields=["is_active", "is_featured"]),
        ]

    def __str__(self):
        return f"{self.name} ({self.sku})"

    @property
    def effective_price(self):
        return self.discount_price or self.price

    @property
    def in_stock(self):
        return self.stock_quantity > 0


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="products/")
    alt_text = models.CharField(max_length=150, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order"]


class Review(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="reviews")
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name="reviews")
    rating = models.PositiveSmallIntegerField()  # 1-5
    title = models.CharField(max_length=120, blank=True)
    body = models.TextField(blank=True)
    is_verified_purchase = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("product", "profile")


# ──────────────────────────────────────────────────────────────────
# WISHLIST
# ──────────────────────────────────────────────────────────────────

class WishlistItem(models.Model):
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name="wishlist_items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("profile", "product")


# ──────────────────────────────────────────────────────────────────
# CART
# ──────────────────────────────────────────────────────────────────

class Cart(models.Model):
    profile = models.OneToOneField(Profile, on_delete=models.CASCADE, related_name="cart")
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def subtotal(self):
        return sum(item.line_total for item in self.items.all())


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        unique_together = ("cart", "product")

    @property
    def line_total(self):
        return self.product.effective_price * self.quantity


# ──────────────────────────────────────────────────────────────────
# COUPONS
# ──────────────────────────────────────────────────────────────────

class Coupon(models.Model):
    DISCOUNT_TYPE = [("flat", "Flat Amount"), ("percent", "Percentage")]

    code = models.CharField(max_length=30, unique=True)
    discount_type = models.CharField(max_length=10, choices=DISCOUNT_TYPE)
    discount_value = models.DecimalField(max_digits=8, decimal_places=2)
    min_order_value = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    max_uses = models.PositiveIntegerField(null=True, blank=True)
    used_count = models.PositiveIntegerField(default=0)
    valid_from = models.DateTimeField()
    valid_until = models.DateTimeField()
    is_active = models.BooleanField(default=True)

    def is_valid(self, order_value: Decimal) -> bool:
        now = timezone.now()
        if not self.is_active or not (self.valid_from <= now <= self.valid_until):
            return False
        if self.max_uses and self.used_count >= self.max_uses:
            return False
        return order_value >= self.min_order_value


# ──────────────────────────────────────────────────────────────────
# ORDERS
# ──────────────────────────────────────────────────────────────────

class Order(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("processing", "Processing"),
        ("shipped", "Shipped"),
        ("in_transit", "In Transit"),
        ("delivered", "Delivered"),
        ("cancelled", "Cancelled"),
        ("returned", "Returned"),
    ]
    PAYMENT_METHODS = [
        ("upi", "UPI"),
        ("card", "Credit/Debit Card"),
        ("netbanking", "Net Banking"),
        ("wallet", "Wallet"),
        ("cod", "Cash on Delivery"),
    ]
    PAYMENT_STATUS = [("pending", "Pending"), ("paid", "Paid"), ("failed", "Failed"), ("refunded", "Refunded")]

    order_number = models.CharField(max_length=20, unique=True, default=uuid.uuid4().hex[:10].upper())
    profile = models.ForeignKey(Profile, on_delete=models.PROTECT, related_name="orders")
    shipping_address = models.ForeignKey(Address, on_delete=models.PROTECT)

    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    discount_total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    wallet_applied = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    shipping_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    grand_total = models.DecimalField(max_digits=10, decimal_places=2)

    coupon = models.ForeignKey(Coupon, null=True, blank=True, on_delete=models.SET_NULL)

    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHODS)
    payment_status = models.CharField(max_length=10, choices=PAYMENT_STATUS, default="pending")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")

    placed_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.order_number


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)  # price at time of purchase

    @property
    def line_total(self):
        return self.unit_price * self.quantity


# ──────────────────────────────────────────────────────────────────
# WALLET
# ──────────────────────────────────────────────────────────────────

class Wallet(models.Model):
    profile = models.OneToOneField(Profile, on_delete=models.CASCADE, related_name="wallet")
    balance = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return f"Wallet({self.profile}) = ₹{self.balance}"


class WalletTransaction(models.Model):
    TXN_TYPE = [("credit", "Credit"), ("debit", "Debit")]
    SOURCE_CHOICES = [
        ("referral_reward", "Referral Reward"),
        ("order_payment", "Order Payment"),
        ("order_refund", "Order Refund"),
        ("welcome_bonus", "Welcome Bonus"),
        ("admin_adjustment", "Admin Adjustment"),
    ]

    wallet = models.ForeignKey(Wallet, on_delete=models.CASCADE, related_name="transactions")
    txn_type = models.CharField(max_length=10, choices=TXN_TYPE)
    source = models.CharField(max_length=30, choices=SOURCE_CHOICES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.CharField(max_length=200, blank=True)
    related_order = models.ForeignKey(Order, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


# ──────────────────────────────────────────────────────────────────
# REFERRAL PROGRAM (4-level)
# ──────────────────────────────────────────────────────────────────

class ReferralSettings(models.Model):
    """Singleton-style config so admins can tune reward amounts without a deploy."""
    level_1_reward = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("100.00"))
    level_2_reward = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("50.00"))
    level_3_reward = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("25.00"))
    level_4_reward = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("10.00"))

    def reward_for_level(self, level: int) -> Decimal:
        return {
            1: self.level_1_reward,
            2: self.level_2_reward,
            3: self.level_3_reward,
            4: self.level_4_reward,
        }.get(level, Decimal("0.00"))


class ReferralReward(models.Model):
    """A single reward payout triggered when `referee` completes a qualifying action (signup/first order)."""
    referrer = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name="referral_rewards_given")
    referee = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name="referral_rewards_received")
    level = models.PositiveSmallIntegerField()  # 1–4
    amount = models.DecimalField(max_digits=8, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("referrer", "referee", "level")
