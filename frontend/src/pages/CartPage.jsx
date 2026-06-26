import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function CartPage() {
  const { cart, setQuantity, removeItem } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState("");

  if (!cart.items.length) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-20 text-center">
        <p className="text-gray-500 mb-6">Your cart is empty.</p>
        <Link to="/shop" className="bg-gold text-maroon-deep px-6 py-3 rounded font-semibold text-sm">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-8 py-10">
      <span className="font-accent text-maroon">{cart.items.length} Items</span>
      <h1 className="font-display text-3xl text-maroon-deep mb-8">Your Shopping Cart</h1>

      <div className="grid md:grid-cols-[1.6fr_1fr] gap-10">
        <div>
          {cart.items.map((item) => (
            <div key={item.id} className="grid grid-cols-[80px_1fr_auto] gap-5 items-center bg-white border border-black/5 rounded-2xl p-4 mb-4">
              <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-[#f7eedb] to-[#ecd9ab]" />
              <div>
                <p className="text-sm font-medium mb-1">{item.product.name}</p>
                <p className="text-xs text-gray-400 mb-2">SKU {item.product.sku}</p>
                <div className="flex items-center border border-black/10 rounded-full w-fit">
                  <button onClick={() => setQuantity(item.product.id, item.quantity - 1)} className="w-8 h-8 text-maroon">−</button>
                  <span className="w-8 text-center text-sm">{item.quantity}</span>
                  <button onClick={() => setQuantity(item.product.id, item.quantity + 1)} className="w-8 h-8 text-maroon">+</button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-maroon-deep mb-2">₹{item.line_total}</p>
                <button onClick={() => removeItem(item.product.id)} className="text-xs text-red-500">Remove</button>
              </div>
            </div>
          ))}

          <div className="flex gap-3 mt-6">
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Enter coupon code"
              className="flex-1 border border-black/10 rounded-lg px-4 py-3 text-sm"
            />
            <button className="bg-maroon-deep text-white rounded-lg px-6 text-sm">Apply</button>
          </div>
        </div>

        <div className="bg-white border border-black/5 rounded-2xl p-6 h-fit">
          <h3 className="font-display text-lg text-maroon-deep mb-4">Order Summary</h3>
          <Row label="Subtotal" value={`₹${cart.subtotal}`} />
          <Row label="Shipping" value="Free" />
          <div className="border-t border-black/5 pt-3 mt-2 flex justify-between font-semibold text-maroon-deep">
            <span>Total</span><span>₹{cart.subtotal}</span>
          </div>
          <button
            onClick={() => navigate(isAuthenticated ? "/checkout" : "/login")}
            className="w-full bg-gold text-maroon-deep font-semibold rounded-lg py-3.5 mt-5 text-sm"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm mb-3 text-[#4a4a4a]">
      <span>{label}</span><span>{value}</span>
    </div>
  );
}
