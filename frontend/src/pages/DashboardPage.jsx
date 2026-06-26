import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useOrders, useWallet, useReferralDashboard } from "../hooks/useCatalog";

const MENU = [
  { label: "📊 Dashboard", to: "/dashboard" },
  { label: "📦 Orders", to: "/dashboard" },
  { label: "♡ Wishlist", to: "/wishlist" },
  { label: "₹ Wallet", to: "/dashboard" },
  { label: "🎁 Referral Dashboard", to: "/dashboard/referrals" },
  { label: "⚙️ Profile Settings", to: "/dashboard" },
];

export default function DashboardPage() {
  const { profile } = useAuth();
  const { data: orders } = useOrders();
  const { data: wallet } = useWallet();
  const { data: referral } = useReferralDashboard();

  return (
    <div className="max-w-6xl mx-auto px-8 py-10 grid md:grid-cols-[230px_1fr] gap-9">
      <aside>
        <div className="bg-white border border-black/5 rounded-2xl p-5 text-center mb-5">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold-soft to-gold mx-auto mb-3" />
          <h4 className="font-display text-maroon-deep">{profile?.username}</h4>
          <p className="text-xs text-gray-400">{profile?.email}</p>
        </div>
        <nav className="bg-white border border-black/5 rounded-2xl p-2">
          {MENU.map((item) => (
            <Link key={item.label} to={item.to} className="block px-4 py-3 rounded-lg text-sm hover:bg-[#fdf6e6]">
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main>
        <h1 className="font-display text-3xl text-maroon-deep mb-6">{profile?.username}'s Dashboard</h1>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
          <Stat label="Wallet Balance" value={`₹${wallet?.balance ?? 0}`} />
          <Stat label="Referral Earnings" value={`₹${referral?.total_earned ?? 0}`} />
          <Stat label="Total Orders" value={orders?.length ?? 0} />
          <Stat label="Referral Code" value={profile?.referral_code} small />
        </div>

        <div className="bg-white border border-black/5 rounded-2xl p-6 mb-6">
          <h3 className="font-display text-lg text-maroon-deep mb-4">Recent Orders</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-gray-400 border-b border-black/5">
                <th className="pb-3">Order</th><th>Total</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders?.map((o) => (
                <tr key={o.id} className="border-b border-black/5">
                  <td className="py-3">{o.order_number}</td>
                  <td>₹{o.grand_total}</td>
                  <td><StatusPill status={o.status} /></td>
                </tr>
              ))}
              {!orders?.length && (
                <tr><td colSpan={3} className="py-6 text-center text-gray-400">No orders yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, small }) {
  return (
    <div className="bg-white border border-black/5 rounded-2xl p-5">
      <p className="text-xs text-gray-400 mb-2">{label}</p>
      <p className={small ? "text-sm font-mono text-maroon-deep" : "text-xl font-semibold text-maroon-deep"}>{value}</p>
    </div>
  );
}

function StatusPill({ status }) {
  const styles = {
    delivered: "bg-green-100 text-green-700",
    in_transit: "bg-yellow-100 text-yellow-700",
    processing: "bg-purple-100 text-purple-700",
    pending: "bg-gray-100 text-gray-600",
  };
  return (
    <span className={`text-xs px-3 py-1 rounded-full capitalize ${styles[status] || styles.pending}`}>
      {status?.replace("_", " ")}
    </span>
  );
}
