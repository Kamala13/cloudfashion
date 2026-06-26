# Cloud Fashion — Frontend

React + Vite + Tailwind frontend, wired to the Django REST backend (`cloudfashion-backend.zip`).

## Setup

```bash
npm install
npm run dev
```

Runs on `http://localhost:5173`. The Vite dev server proxies `/api/*` to
`http://localhost:8000` (your Django backend) — see `vite.config.js`.

## Structure

```
src/
  api/
    client.js        # Axios instance with JWT access/refresh token handling
    endpoints.js      # Typed API call functions, grouped by domain
  context/
    AuthContext.jsx   # login/signup/logout, current profile
    CartContext.jsx   # cart state synced with /api/cart/
  hooks/
    useCatalog.js     # React Query hooks: products, categories, wallet, referrals, orders
  components/
    Header.jsx, Footer.jsx, ProductCard.jsx, ProtectedRoute.jsx
  pages/
    HomePage, ShopPage, ProductDetailPage, CartPage, CheckoutPage,
    OrderSuccessPage, LoginPage, SignupPage, DashboardPage, ReferralDashboardPage
  App.jsx             # route table
  main.jsx            # providers (Router, QueryClient, Auth, Cart)
```

## How auth + referral signup works end to end

1. `SignupPage` reads a `?ref=CODE` query param (set when someone shares their
   referral link) and pre-fills the referral code field.
2. `AuthContext.signup()` calls `POST /api/auth/signup/`, then logs the user
   in immediately to get a JWT pair.
3. The backend links the new profile under the referrer and pays out the
   4-level referral chain **on the new user's first paid order**, not at
   signup — see `core/referrals.py` in the backend.

## Known gaps to fill in for production

- `OrderSuccessPage` looks up the order by scanning the user's order list;
  add a `GET /api/orders/by-number/<order_number>/` endpoint for a direct lookup.
- Wishlist UI isn't built yet (the hook `useWishlist()` already exists in
  `useCatalog.js` — just needs a `WishlistPage`).
- Admin-side React app isn't included here; the Admin Dashboard mockup
  (separate HTML file) should be rebuilt as authenticated routes once the
  backend's `IsAdminUser` permission router is added.
- No payment gateway integration yet — `paymentMethod` is currently just
  passed straight to the backend, which marks non-COD orders as "paid"
  immediately. Wire in Razorpay/Stripe before going live.
