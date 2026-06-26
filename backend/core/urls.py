from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_nested import routers as nested_routers

from core import views

router = DefaultRouter()
router.register("categories", views.CategoryViewSet, basename="category")
router.register("collections", views.CollectionViewSet, basename="collection")
router.register("products", views.ProductViewSet, basename="product")
router.register("wishlist", views.WishlistViewSet, basename="wishlist")
router.register("addresses", views.AddressViewSet, basename="address")
router.register("orders", views.OrderViewSet, basename="order")

products_router = nested_routers.NestedDefaultRouter(router, "products", lookup="product")
products_router.register("reviews", views.ReviewViewSet, basename="product-reviews")

urlpatterns = [
    path("auth/signup/", views.SignupView.as_view(), name="signup"),
    path("auth/me/", views.MeView.as_view(), name="me"),

    path("cart/", views.CartView.as_view(), name="cart"),
    path("checkout/", views.CheckoutView.as_view(), name="checkout"),

    path("wallet/", views.WalletView.as_view(), name="wallet"),

    path("referral/dashboard/", views.ReferralDashboardView.as_view(), name="referral-dashboard"),
    path("referral/tree/", views.ReferralTreeView.as_view(), name="referral-tree"),

    path("", include(router.urls)),
    path("", include(products_router.urls)),
]

# Mount under project urls.py with:
#   path("api/", include("core.urls")),
