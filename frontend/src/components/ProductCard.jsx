import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../hooks/useCatalog";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { add: addToWishlist } = useWishlist();
  const hasDiscount = product.discount_price && product.discount_price < product.price;

  return (
    <div className="bg-white rounded-2xl border border-black/5 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition">
      <Link to={`/products/${product.slug}`}>
        <div className="aspect-square bg-gradient-to-br from-[#f7eedb] to-[#ecd9ab] flex items-center justify-center font-display text-xl text-maroon-deep/30 relative">
          {product.primary_image ? (
            <img src={product.primary_image} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            product.category?.name || "Jewellery"
          )}
          {!product.in_stock && (
            <span className="absolute top-3 left-3 bg-maroon-deep text-white text-[10px] px-2 py-1 rounded-full">
              Out of Stock
            </span>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              addToWishlist.mutate(product.id);
            }}
            className="absolute top-3 right-3 bg-white rounded-full w-8 h-8 flex items-center justify-center text-maroon shadow"
            title="Add to wishlist"
          >
            ♡
          </button>
        </div>
      </Link>
      <div className="p-4">
        <Link to={`/products/${product.slug}`}>
          <p className="text-sm font-medium mb-1 hover:text-maroon">{product.name}</p>
        </Link>
        <div className="text-gold text-xs mb-2">
          {"★".repeat(Math.round(product.avg_rating || 0))}
          {"☆".repeat(5 - Math.round(product.avg_rating || 0))}
          <span className="text-gray-400"> ({product.review_count})</span>
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="font-semibold text-maroon-deep">₹{product.effective_price}</span>
          {hasDiscount && <span className="text-xs text-gray-400 line-through">₹{product.price}</span>}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => addItem(product.id, 1)}
            disabled={!product.in_stock}
            className="flex-1 border border-maroon text-maroon text-xs rounded py-2 hover:bg-maroon hover:text-white transition disabled:opacity-40"
          >
            Add To Cart
          </button>
          <Link
            to={`/products/${product.slug}`}
            className="flex-1 text-center bg-gold text-maroon-deep text-xs font-semibold rounded py-2"
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
}
