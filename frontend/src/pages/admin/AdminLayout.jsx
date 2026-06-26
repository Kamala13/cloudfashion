import { Outlet, Link } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="grid grid-cols-[240px_1fr] min-h-screen">
      <aside className="bg-[#2a0a10] text-[#d9c9c9] p-6">
        <p className="font-display text-xl text-white mb-6">Cloud Admin</p>
        <nav className="flex flex-col gap-2 text-sm">
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/products">Products</Link>
          <Link to="/admin/orders">Orders</Link>
          <Link to="/admin/referrals">Referrals</Link>
        </nav>
      </aside>
      <main className="p-8"><Outlet /></main>
    </div>
  );
}
