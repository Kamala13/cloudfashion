# Cloud Fashion — Backend Scaffold

Django REST Framework backend for the Cloud Fashion jewellery e-commerce platform.
This is the **core app** — drop it into a Django project (`django-admin startproject cloudfashion .`)
and mount the API.

## Structure

```
core/
  models.py        # Profile, Product, Cart, Order, Wallet, Referral models
  referrals.py      # 4-level referral reward engine (walks the chain, credits wallets)
  serializers.py    # DRF serializers for every model above
  views.py          # ViewSets + APIViews: catalog, cart, checkout, wallet, referral dashboard
  urls.py           # Router wiring — mount at /api/
requirements.txt
```

## Setup

```bash
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
django-admin startproject cloudfashion .
# move this core/ folder into the project root (next to manage.py)
```

In `cloudfashion/settings.py`, add:

```python
INSTALLED_APPS += [
    "rest_framework",
    "rest_framework_simplejwt",
    "corsheaders",
    "django_filters",
    "core",
]

MIDDLEWARE.insert(0, "corsheaders.middleware.CorsMiddleware")
CORS_ALLOWED_ORIGINS = ["http://localhost:5173"]  # Vite dev server

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
}

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "cloudfashion",
        "USER": "postgres",
        "PASSWORD": "postgres",
        "HOST": "localhost",
        "PORT": "5432",
    }
}
```

In `cloudfashion/urls.py`:

```python
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("core.urls")),
    path("api/auth/login/", TokenObtainPairView.as_view()),
    path("api/auth/refresh/", TokenRefreshView.as_view()),
]
```

Then:

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

## Key design decisions

- **Referral rewards fire on first paid order** (`CheckoutView`), not on signup alone —
  this avoids paying out for accounts that never convert. Swap the trigger in
  `process_referral_rewards()` if you want signup-time rewards instead.
- **Idempotent rewards**: `ReferralReward` has a `unique_together` constraint on
  (referrer, referee, level), so re-running the reward engine never double-pays.
- **4 levels, configurable**: `ReferralSettings` is a singleton row admins can edit
  in Django Admin to change ₹100/₹50/₹25/₹10 without a deploy.
- **Wallet balance is server-authoritative** — always derived from `WalletTransaction`
  history in practice; the `Wallet.balance` field is a cached running total updated
  atomically inside `transaction.atomic()` blocks.

## Still needed for production

- JWT login view wiring (shown above) and password reset flow
- Admin permission classes (`IsAdminUser`) on a separate `/api/admin/` router for the
  Admin Dashboard screens (product/inventory/order/coupon/banner management)
- Payment gateway webhook (Razorpay/Stripe) to flip `payment_status` from pending→paid
  for non-COD orders before triggering referral rewards
- Celery task queue if reward processing should be async at scale
