# Cloud Fashion — Project Scaffold

This is a starter scaffold matching the original spec: React/Vite frontend + Django REST/PostgreSQL backend, JWT auth, with the referral & wallet rewards system wired end-to-end as the reference implementation.

## What's here

```
backend/cloudfashion/
  apps/
    accounts/    — custom User model, referral_code, Address
    products/    — Category, Collection, Product, reviews, wishlist
                   (full serializers + viewsets + urls — most complete app, use as the template)
    orders/      — Cart, CartItem, Order, OrderItem, Coupon
    wallet/      — Wallet, WalletTransaction (+ API views/serializers)
    referrals/   — Referral, ReferralRewardTier, referral-chain builder,
                   reward_qualifying_referrals() — the core payout logic
  urls.py            — root API routing
  settings_excerpt.py — INSTALLED_APPS, DRF/JWT config, DB config to merge in

frontend/src/
  api/client.js      — axios instance with JWT refresh + typed API helpers
  App.jsx            — full route tree (storefront, account, admin)
  pages/ShopPage.jsx, ProductDetailPage.jsx — fully wired to the API (use as the template)
  pages/...          — remaining pages are thin stubs ready to be filled in
  components/Header.jsx, Footer.jsx
```

## What's NOT included (next steps)

- `orders/serializers.py`, `orders/views.py`, `orders/urls.py` — checkout logic
  (apply coupon → apply wallet → create Order/OrderItems → trigger
  `referrals.reward_qualifying_referrals()` on first paid order)
- `accounts/views.py` — `RegisterView` and `CustomTokenObtainPairView` referenced
  in `urls.py` (register should call `referrals.build_referral_chain()` if a
  `?ref=` code was supplied)
- Django admin registrations (`admin.py` per app) for the Admin Dashboard
  modules (Product/Category/Inventory/Coupon/Banner management)
- Migrations (`python manage.py makemigrations`) once models are finalized
- Payment gateway integration (Razorpay/Stripe) behind the `payment_method` field
- Tests

## Running locally

**Backend**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install django djangorestframework djangorestframework-simplejwt django-filter django-cors-headers psycopg2-binary
# django-admin startproject cloudfashion .   (if scaffolding fresh)
# merge settings_excerpt.py into cloudfashion/settings.py
python manage.py migrate
python manage.py runserver
```

**Frontend**
```bash
cd frontend
npm install
npm run dev   # http://localhost:5173, proxies /api to :8000
```

## Design reference

The five static HTML mockups built earlier (homepage, shop, product detail,
cart/checkout, customer dashboard, admin dashboard) are the visual spec for
these React pages — same color tokens (`gold`, `maroon`, `ivory`) are already
in `tailwind.config.js`.
