import { useState } from "react";
import { useParams } from "react-router-dom";
import { useProduct, useWishlist } from "../hooks/useCatalog";
import { useCart } from "../context/CartContext";

const TABS = ["Description", "Specifications", "Reviews", "Related Products"];

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { data: product, isLoading } = useProduct(slug);
  const { addItem } = useCart();
  const { add: addToWishlist } = useWishlist();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState(0);
  const [activeImg, setActiveImg] = useState(0);

  if (isLoading) return <p className="text-center py-20 text-gray-400">Loading…</p>;
  if (!product) return <p className="text-center py-20 text-gray-400">Product not found.</p>;

  const hasDiscount = product.discount_price && product.discount_price < product.price;

  return (
    <div className="max-w-6xl mx-auto px-8 py-10">
      <div className="grid md:grid-cols-2 gap-14 mb-16">
        {/* GALLERY */}
        <div className="flex gap-4">
          <div className="flex flex-col gap-3">
            {(product.images?.length ? product.images : [{ id: 0 }]).map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveImg(i)}
                className={`w-16 h-16 rounded-lg bg-gradient-to-br from-[#f7eedb] to-[#ecd9ab] border-2 ${
                  activeImg === i ? "border-gold" : "border-transparent"
                }`}
              />
            ))}
          </div>
          <div className="flex-1 aspect-square rounded-2xl bg-gradient-to-br from-[#f7eedb] to-[#ecd9ab] flex items-center justify-center font-display text-2xl text-maroon-deep/30">
            {product.images?.[activeImg]?.image ? (
              <img src={product.images[activeImg].image} alt={product.name} className="w-full h-full object-cover rounded-2xl" />
            ) : (
              product.name
            )}
          </div>
        </div>

        {/* INFO */}
        <div>
          <span className="font-accent text-maroon block mb-1">{product.category?.name}</span>
          <h1 className="font-display text-3xl text-maroon-deep mb-3">{product.name}</h1>
          <div className="flex items-center gap-4 mb-4 text-sm">
            <span className="text-gold">
              {"★".repeat(Math.round(product.avg_rating || 0))}
              {"☆".repeat(5 - Math.round(product.avg_rating || 0))}
            </span>
            <span className="text-maroon underline cursor-pointer">{product.review_count} reviews</span>
            <span className="text-gray-400">SKU: {product.sku}</span>
          </div>
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-2xl font-semibold text-maroon-deep">₹{product.effective_price}</span>
            {hasDiscount && <span className="text-lg text-gray-400 line-through">₹{product.price}</span>}
          </div>
          <p className={`text-sm mb-6 ${product.in_stock ? "text-green-700" : "text-red-600"}`}>
            ● {product.in_stock ? `In Stock — ${product.stock_quantity} available` : "Out of Stock"}
          </p>
          <p className="text-sm text-[#5a4a4a] leading-7 mb-6">{product.description}</p>

          <div className="flex items-center gap-5 mb-6">
            <div className="flex items-center border border-black/10 rounded-full">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-9 h-9 text-maroon">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="w-9 h-9 text-maroon">+</button>
            </div>
            <span onClick={() => addToWishlist.mutate(product.id)} className="text-sm text-maroon cursor-pointer">♡ Add to Wishlist</span>
          </div>

          <div className="flex gap-4 mb-6">
            <button
              onClick={() => addItem(product.id, qty)}
              disabled={!product.in_stock}
              className="flex-1 border border-maroon text-maroon py-3.5 rounded text-sm disabled:opacity-40"
            >
              Add To Cart
            </button>
            <button
              onClick={() => addItem(product.id, qty)}
              disabled={!product.in_stock}
              className="flex-1 bg-gold text-maroon-deep font-semibold py-3.5 rounded text-sm disabled:opacity-40"
            >
              Buy Now
            </button>
          </div>

          <div className="flex gap-6 text-xs text-[#6a5a5a] border-t border-b border-black/5 py-4 flex-wrap">
            <span>✦ Secure Payments</span>
            <span>✦ 7-Day Easy Returns</span>
            <span>✦ Certified Hallmark Gold</span>
            <span>✦ Free Insured Shipping</span>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="border-b border-black/5 flex gap-9 mb-7">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className={`pb-3 text-sm ${
              activeTab === i ? "text-maroon-deep font-semibold border-b-2 border-gold" : "text-gray-400"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 0 && <p className="text-sm text-[#4a4a4a] leading-7 max-w-3xl">{product.description}</p>}
      {activeTab === 1 && (
        <table className="text-sm max-w-lg w-full">
          <tbody>
            <Row label="Material" value={product.material} />
            <Row label="Weight" value={product.weight_grams ? `${product.weight_grams} grams` : "—"} />
            <Row label="Occasion" value={product.occasion || "—"} />
            <Row label="Stock" value={`${product.stock_quantity} units`} />
          </tbody>
        </table>
      )}
      {activeTab === 2 && <p className="text-sm text-gray-500">Reviews load here via /api/products/{slug}/reviews/.</p>}
      {activeTab === 3 && <p className="text-sm text-gray-500">Related products from the same category render here.</p>}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <tr className="border-b border-black/5">
      <td className="py-2.5 text-gray-400 w-40 capitalize">{label}</td>
      <td className="py-2.5 capitalize">{value}</td>
    </tr>
  );
}
