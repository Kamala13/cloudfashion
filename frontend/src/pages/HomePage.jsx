import { Link } from "react-router-dom";
import { useProducts, useCategories } from "../hooks/useCatalog";
import ProductCard from "../components/ProductCard";

export default function HomePage() {
  const { data: categories } = useCategories();
  const { data: products } = useProducts({ sort: "rating" });

  return (
    <div>
      {/* HERO */}
      <section className="min-h-[80vh] flex items-center justify-center text-center bg-gradient-to-br from-[#fdf9ef] via-[#f3e9d6] to-[#f6e7d0] px-6">
        <div className="max-w-2xl">
          <span className="font-accent text-maroon block mb-4">Cloud Fashion</span>
          <h1 className="font-display text-4xl md:text-5xl text-maroon-deep mb-5 leading-tight">
            Timeless Jewellery Crafted For Every Occasion
          </h1>
          <p className="text-[#5a4a4a] mb-8">
            Discover handcrafted jewellery collections designed to celebrate beauty, elegance, and tradition.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/shop" className="bg-gold text-maroon-deep px-8 py-3 rounded font-semibold text-sm">
              Shop Collection
            </Link>
            <Link to="/shop?sort=newest" className="border border-maroon text-maroon px-8 py-3 rounded text-sm">
              Explore New Arrivals
            </Link>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-8 py-20">
        <SectionHead eyebrow="Curated For You" title="Featured Categories" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
          {(categories || PLACEHOLDER_CATEGORIES).map((cat) => (
            <Link
              key={cat.id || cat.name}
              to={`/shop?category=${cat.slug}`}
              className="aspect-[3/4] rounded-2xl bg-gradient-to-br from-[#efe2c4] to-[#e3c98c] flex items-end justify-center relative overflow-hidden group"
            >
              <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/55 to-transparent text-white text-sm text-center py-3">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-8 py-10">
        <SectionHead eyebrow="Loved By Our Customers" title="Best Selling Products" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {products?.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* REFERRAL PROMO */}
      <section className="max-w-7xl mx-auto px-8 py-20">
        <div className="bg-gradient-to-br from-white via-[#fbf1d8] to-[#f3e2b3] rounded-3xl p-12 grid md:grid-cols-2 gap-10 items-center border border-black/5">
          <div>
            <span className="font-accent text-maroon block mb-2">Referral & Wallet Rewards</span>
            <h2 className="font-display text-3xl text-maroon-deep mb-4">Invite Friends & Earn Rewards</h2>
            <p className="text-[#6a5a4a] mb-6">
              Share your referral code and earn wallet rewards every time a friend joins Cloud Fashion.
            </p>
            <div className="flex gap-3 flex-wrap mb-6">
              {[["1", 100], ["2", 50], ["3", 25], ["4", 10]].map(([lvl, amt]) => (
                <span key={lvl} className="bg-white border border-gold rounded-full px-4 py-2 text-sm">
                  Level {lvl} — <b className="text-gold">₹{amt}</b>
                </span>
              ))}
            </div>
            <Link to="/dashboard/referrals" className="bg-gold text-maroon-deep px-6 py-3 rounded font-semibold text-sm">
              Join Referral Program
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHead({ eyebrow, title }) {
  return (
    <div className="text-center mb-10">
      <span className="font-accent text-maroon">{eyebrow}</span>
      <h2 className="font-display text-3xl text-maroon-deep mt-1">{title}</h2>
      <div className="w-14 h-0.5 bg-gold mx-auto mt-4" />
    </div>
  );
}

// Used only if the API hasn't returned categories yet (first paint / offline demo).
const PLACEHOLDER_CATEGORIES = [
  { name: "Gold Jewellery", slug: "gold" },
  { name: "Silver Jewellery", slug: "silver" },
  { name: "Diamond Jewellery", slug: "diamond" },
  { name: "Bridal Collection", slug: "bridal" },
  { name: "Temple Jewellery", slug: "temple" },
];
