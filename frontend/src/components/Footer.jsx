import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-[#1d0a0d] text-[#d9c9c9] mt-20">
      <div className="max-w-7xl mx-auto px-8 py-16 grid grid-cols-1 md:grid-cols-5 gap-10">
        <div className="md:col-span-1">
          <div className="font-display text-xl font-bold text-gold-soft mb-3">Cloud Fashion</div>
          <p className="text-sm text-[#b8a3a3]">
            Handcrafted jewellery designed to celebrate beauty, elegance, and tradition.
          </p>
        </div>
        <FooterCol title="Company" links={["About Us", "Our Story", "Careers"]} />
        <FooterCol title="Shop" links={["Rings", "Earrings", "Necklaces", "Bridal Collection"]} />
        <FooterCol
          title="Customer"
          links={["My Account", "Wallet", "Referral Dashboard", "Orders"]}
          to="/dashboard"
        />
        <FooterCol title="Support" links={["Contact", "FAQ", "Privacy Policy", "Refund Policy"]} />
      </div>
      <div className="text-center text-xs text-[#9c8888] border-t border-white/10 py-6">
        © 2026 Cloud Fashion. All rights reserved.
      </div>
    </footer>
  );
}

function FooterCol({ title, links, to = "#" }) {
  return (
    <div>
      <h4 className="text-xs uppercase tracking-wide text-gold-soft mb-4">{title}</h4>
      <ul className="flex flex-col gap-2 text-sm">
        {links.map((l) => (
          <li key={l}>
            <Link to={to} className="hover:text-gold-soft">{l}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
