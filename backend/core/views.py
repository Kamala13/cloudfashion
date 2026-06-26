import uuid
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db import models, transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import (
    Address, Cart, CartItem, Category, Collection, Coupon, Order, OrderItem,
    Product, Profile, Review, Wallet, WalletTransaction, WishlistItem,
)
from core.referrals import get_referral_counts_by_level, get_referral_tree, process_referral_rewards
from core.serializers import (
    AddressSerializer, CartSerializer, CategorySerializer, CheckoutSerializer,
    CollectionSerializer, OrderSerializer, ProductDetailSerializer,
    ProductListSerializer, ProfileSerializer, ReviewSerializer,
    SignupSerializer, WalletSerializer, WishlistItemSerializer,
)

User = get_user_model()


# ──────────────────────────────────────────────────────────────────
# AUTH / PROFILE
# ──────────────────────────────────────────────────────────────────

class SignupView(APIView):
    """
    Registers a new user, creates their Profile (with a fresh referral_code),
    links them under a referrer if a valid referral_code was supplied, and
    triggers the 4-level reward payout up the chain.
    """
    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = User.objects.create_user(
            username=data["username"], email=data["email"], password=data["password"],
            first_name=data.get("full_name", ""),
        )

        referrer = None
        ref_code = data.get("referral_code", "").strip()
        if ref_code:
            referrer = Profile.objects.filter(referral_code__iexact=ref_code).first()

        profile = Profile.objects.create(
            user=user,
            referral_code=f"CLOUD-{user.username.upper()}{uuid.uuid4().hex[:4].upper()}",
            referred_by=referrer,
        )
        Wallet.objects.create(profile=profile, balance=Decimal("0.00"))
        Cart.objects.create(profile=profile)

        if referrer:
            process_referral_rewards(referee=profile)

        return Response(ProfileSerializer(profile).data, status=status.HTTP_201_CREATED)


class MeView(generics.RetrieveAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user.profile


# ──────────────────────────────────────────────────────────────────
# CATALOG
# ──────────────────────────────────────────────────────────────────

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class CollectionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Collection.objects.all()
    serializer_class = CollectionSerializer
    permission_classes = [permissions.AllowAny]


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Supports filtering via query params, e.g.:
    /api/products/?category=necklaces&material=gold&min_price=1000&max_price=50000&occasion=bridal&min_rating=4
    """
    queryset = Product.objects.filter(is_active=True).prefetch_related("images")
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        return ProductDetailSerializer if self.action == "retrieve" else ProductListSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params

        if category := params.get("category"):
            qs = qs.filter(category__slug=category)
        if material := params.get("material"):
            qs = qs.filter(material=material)
        if occasion := params.get("occasion"):
            qs = qs.filter(occasion=occasion)
        if min_price := params.get("min_price"):
            qs = qs.filter(price__gte=min_price)
        if max_price := params.get("max_price"):
            qs = qs.filter(price__lte=max_price)
        if min_rating := params.get("min_rating"):
            qs = qs.filter(avg_rating__gte=min_rating)
        if params.get("in_stock") == "true":
            qs = qs.filter(stock_quantity__gt=0)

        sort = params.get("sort")
        sort_map = {
            "price_asc": "price", "price_low": "price",
            "price_desc": "-price", "price_high": "-price",
            "newest": "-created_at", "rating": "-avg_rating",
        }
        if sort in sort_map:
            qs = qs.order_by(sort_map[sort])

        return qs


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Review.objects.filter(product_id=self.kwargs["product_pk"])

    def perform_create(self, serializer):
        has_purchased = OrderItem.objects.filter(
            order__profile=self.request.user.profile,
            order__payment_status="paid",
            product_id=self.kwargs["product_pk"],
        ).exists()
        serializer.save(
            profile=self.request.user.profile,
            product_id=self.kwargs["product_pk"],
            is_verified_purchase=has_purchased,
        )


# ──────────────────────────────────────────────────────────────────
# WISHLIST
# ──────────────────────────────────────────────────────────────────

class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WishlistItem.objects.filter(profile=self.request.user.profile)

    def perform_create(self, serializer):
        serializer.save(profile=self.request.user.profile)


# ──────────────────────────────────────────────────────────────────
# CART
# ──────────────────────────────────────────────────────────────────

class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(profile=request.user.profile)
        return Response(CartSerializer(cart).data)

    def post(self, request):
        """Add/update an item: { product_id, quantity }"""
        cart, _ = Cart.objects.get_or_create(profile=request.user.profile)
        product = get_object_or_404(Product, pk=request.data.get("product_id"))
        quantity = int(request.data.get("quantity", 1))

        item, _ = CartItem.objects.get_or_create(cart=cart, product=product, defaults={"quantity": quantity})
        if item.quantity != quantity:
            item.quantity = quantity
            item.save(update_fields=["quantity"])

        return Response(CartSerializer(cart).data)

    def delete(self, request):
        """Remove an item: ?product_id=123"""
        cart = get_object_or_404(Cart, profile=request.user.profile)
        CartItem.objects.filter(cart=cart, product_id=request.query_params.get("product_id")).delete()
        return Response(CartSerializer(cart).data)


# ──────────────────────────────────────────────────────────────────
# ADDRESSES
# ──────────────────────────────────────────────────────────────────

class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(profile=self.request.user.profile)

    def perform_create(self, serializer):
        serializer.save(profile=self.request.user.profile)


# ──────────────────────────────────────────────────────────────────
# CHECKOUT / ORDERS
# ──────────────────────────────────────────────────────────────────

class CheckoutView(APIView):
    """
    Places an order from the user's current cart: validates coupon, applies
    wallet balance, creates the Order + OrderItems, decrements stock, clears
    the cart, and — on first successful paid order — triggers referral payouts
    for the buyer's referral chain (reward-on-first-purchase model).
    """
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        profile = request.user.profile
        cart = get_object_or_404(Cart, profile=profile)
        items = list(cart.items.select_related("product"))
        if not items:
            return Response({"detail": "Cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        address = get_object_or_404(Address, pk=data["address_id"], profile=profile)
        subtotal = sum(i.line_total for i in items)

        discount_total = Decimal("0.00")
        coupon = None
        if code := data.get("coupon_code"):
            coupon = Coupon.objects.filter(code__iexact=code).first()
            if coupon and coupon.is_valid(subtotal):
                discount_total = (
                    coupon.discount_value if coupon.discount_type == "flat"
                    else subtotal * coupon.discount_value / Decimal("100")
                )
                coupon.used_count += 1
                coupon.save(update_fields=["used_count"])

        wallet, _ = Wallet.objects.get_or_create(profile=profile)
        wallet_applied = Decimal("0.00")
        if data.get("use_wallet"):
            wallet_applied = min(data.get("wallet_amount", Decimal("0.00")), wallet.balance, subtotal - discount_total)

        shipping_fee = Decimal("0.00")
        grand_total = subtotal - discount_total - wallet_applied + shipping_fee

        order = Order.objects.create(
            order_number=f"CF-{uuid.uuid4().hex[:6].upper()}",
            profile=profile,
            shipping_address=address,
            subtotal=subtotal,
            discount_total=discount_total,
            wallet_applied=wallet_applied,
            shipping_fee=shipping_fee,
            grand_total=grand_total,
            coupon=coupon,
            payment_method=data["payment_method"],
            payment_status="paid" if data["payment_method"] != "cod" else "pending",
            status="processing",
        )

        for cart_item in items:
            OrderItem.objects.create(
                order=order, product=cart_item.product,
                quantity=cart_item.quantity, unit_price=cart_item.product.effective_price,
            )
            Product.objects.filter(pk=cart_item.product_id).update(
                stock_quantity=models.F("stock_quantity") - cart_item.quantity
            )

        if wallet_applied > 0:
            wallet.balance -= wallet_applied
            wallet.save(update_fields=["balance"])
            WalletTransaction.objects.create(
                wallet=wallet, txn_type="debit", source="order_payment",
                amount=wallet_applied, description=f"Used on order {order.order_number}",
                related_order=order,
            )

        cart.items.all().delete()

        is_first_paid_order = Order.objects.filter(profile=profile, payment_status="paid").count() == 1
        if is_first_paid_order:
            process_referral_rewards(referee=profile)

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(profile=self.request.user.profile).prefetch_related("items")


# ──────────────────────────────────────────────────────────────────
# WALLET
# ──────────────────────────────────────────────────────────────────

class WalletView(generics.RetrieveAPIView):
    serializer_class = WalletSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        wallet, _ = Wallet.objects.get_or_create(profile=self.request.user.profile)
        return wallet


# ──────────────────────────────────────────────────────────────────
# REFERRAL DASHBOARD
# ──────────────────────────────────────────────────────────────────

class ReferralDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile = request.user.profile
        return Response({
            "referral_code": profile.referral_code,
            "counts_by_level": get_referral_counts_by_level(profile),
            "total_earned": profile.referral_rewards_given.aggregate(
                total=models.Sum("amount")
            )["total"] or Decimal("0.00"),
        })


class ReferralTreeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(get_referral_tree(request.user.profile))

