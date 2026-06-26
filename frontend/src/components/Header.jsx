import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/shop?collection=bridal", label: "Collections" },
  { to: "/shop?sort=newest", label: "New Arrivals" },
  { to: "/dashboard/referrals", label: "Referral Program" },
];

export default function Header() {
  const { isAuthenticated, profile, logout } = useAuth();
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-50 bg-ivory/90 backdrop-blur border-b border-black/5">
      <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
        <Link to="/" className="font-display text-2xl font-bold text-maroon">
          Cloud <span className="text-gold">Fashion</span>
        </Link>

        <nav className="hidden lg:flex gap-7">
          {NAV_LINKS.map((link) => (
            <Link key={link.label} to={link.to} className="text-sm hover:text-maroon transition">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5 text-maroon">
          <Link to="/wishlist" title="Wishlist">♡</Link>
          <Link to="/dashboard" title="Wallet">₹</Link>
          <Link to="/cart" className="relative" title="Cart">
            🛍
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-gold text-maroon-deep text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-semibold">
                {itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link to="/dashboard" className="text-sm">{profile?.username}</Link>
              <button onClick={logout} className="text-xs border border-maroon rounded-full px-3 py-1.5">
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="text-xs border border-maroon rounded-full px-4 py-2">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
