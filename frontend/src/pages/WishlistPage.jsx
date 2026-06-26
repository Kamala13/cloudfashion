import { Link } from "react-router-dom";
import { useWishlist } from "../hooks/useCatalog";
import { useCart } from "../context/CartContext";

export default function WishlistPage() {
  const { data: items, isLoading, remove } = useWishlist();
  const { addItem } = useCart();

  if (isLoading) return <p className="text-center py-20 text-gray-400">Loading your wishlist…</p>;

  if (!items?.length) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-20 text-center">
        <p className="text-gray-500 mb-6">Your wishlist is empty.</p>
        <Link to="/shop" className="bg-gold text-maroon-deep px-6 py-3 rounded font-semibold text-sm">
          Discover Jewellery
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-8 py-10">
      <span className="font-accent text-maroon">{items.length} Saved Items</span>
      <h1 className="font-display text-3xl text-maroon-deep mb-8">Your Wishlist</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {items.map((item) => {
          const product = item.product;
          const hasDiscount = product.discount_price && product.discount_price < product.price;

          return (
            <div key={item.id} className="bg-white rounded-2xl border border-black/5 overflow-hidden">
              <Link to={`/products/${product.slug}`}>
                <div className="aspect-square bg-gradient-to-br from-[#f7eedb] to-[#ecd9ab] flex items-center justify-center font-display text-xl text-maroon-deep/30 relative">
                  {product.primary_image ? (
                    <img src={product.primary_image} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    product.category?.name || "Jewellery"
                  )}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      remove.mutate(item.id);
                    }}
                    className="absolute top-3 right-3 bg-white rounded-full w-8 h-8 flex items-center justify-center text-maroon shadow"
                    title="Remove from wishlist"
                  >
                    ✕
                  </button>
                  {!product.in_stock && (
                    <span className="absolute top-3 left-3 bg-maroon-deep text-white text-[10px] px-2 py-1 rounded-full">
                      Out of Stock
                    </span>
                  )}
                </div>
              </Link>
              <div className="p-4">
                <Link to={`/products/${product.slug}`}>
                  <p className="text-sm font-medium mb-1 hover:text-maroon">{product.name}</p>
                </Link>
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="font-semibold text-maroon-deep">₹{product.effective_price}</span>
                  {hasDiscount && <span className="text-xs text-gray-400 line-through">₹{product.price}</span>}
                </div>
                <button
                  onClick={() => addItem(product.id, 1)}
                  disabled={!product.in_stock}
                  className="w-full bg-gold text-maroon-deep text-xs font-semibold rounded py-2 disabled:opacity-40"
                >
                  Move to Cart
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
