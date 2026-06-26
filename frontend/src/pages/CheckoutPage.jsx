import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "../context/CartContext";
import { addressApi, orderApi, walletApi } from "../api/endpoints";

const STEPS = ["Address", "Delivery", "Wallet", "Payment", "Review"];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, refresh: refreshCart } = useCart();
  const [step, setStep] = useState(0);
  const [addressId, setAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [couponCode, setCouponCode] = useState("");
  const [useWallet, setUseWallet] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);

  const { data: addresses } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => addressApi.list().then((r) => r.data),
  });
  const { data: wallet } = useQuery({
    queryKey: ["wallet"],
    queryFn: () => walletApi.get().then((r) => r.data),
  });

  const walletAmount = useWallet ? Math.min(wallet?.balance || 0, cart.subtotal) : 0;
  const estimatedTotal = Math.max(cart.subtotal - walletAmount, 0);

  async function placeOrder() {
    setPlacing(true);
    setError(null);
    try {
      const { data } = await orderApi.checkout({
        address_id: addressId,
        payment_method: paymentMethod,
        coupon_code: couponCode || undefined,
        use_wallet: useWallet,
        wallet_amount: walletAmount,
      });
      await refreshCart();
      navigate(`/order-success/${data.order_number}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      {/* Stepper */}
      <div className="flex justify-center gap-2 mb-10">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs border-2
                ${i < step ? "bg-gold border-gold text-maroon-deep" : ""}
                ${i === step ? "border-maroon-deep text-maroon-deep font-semibold" : "border-ivory text-gray-400"}`}
            >
              {i < step ? "✓" : i + 1}
            </div>
            <span className={`text-xs whitespace-nowrap ${i <= step ? "text-maroon-deep" : "text-gray-400"}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && <div className="flex-1 h-px bg-ivory" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2 bg-white border border-black/5 rounded-2xl p-8">
          {step === 0 && (
            <AddressStep addresses={addresses} addressId={addressId} setAddressId={setAddressId} />
          )}
          {step === 1 && <DeliveryStep />}
          {step === 2 && (
            <WalletStep
              wallet={wallet}
              useWallet={useWallet}
              setUseWallet={setUseWallet}
              couponCode={couponCode}
              setCouponCode={setCouponCode}
            />
          )}
          {step === 3 && (
            <PaymentStep paymentMethod={paymentMethod} setPaymentMethod={setPaymentMethod} />
          )}
          {step === 4 && (
            <ReviewStep
              cart={cart}
              walletAmount={walletAmount}
              total={estimatedTotal}
              paymentMethod={paymentMethod}
              error={error}
            />
          )}

          <div className="flex justify-between mt-8">
            <button
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
              className="px-6 py-3 rounded-lg border border-maroon text-maroon text-sm disabled:opacity-30"
            >
              Back
            </button>
            {step < STEPS.length - 1 ? (
              <button
                disabled={step === 0 && !addressId}
                onClick={() => setStep((s) => s + 1)}
                className="px-6 py-3 rounded-lg bg-maroon-deep text-white text-sm disabled:opacity-40"
              >
                Continue
              </button>
            ) : (
              <button
                disabled={placing}
                onClick={placeOrder}
                className="px-6 py-3 rounded-lg bg-gold text-maroon-deep text-sm font-semibold disabled:opacity-50"
              >
                {placing ? "Placing Order..." : "Place Order"}
              </button>
            )}
          </div>
        </div>

        <OrderSummary cart={cart} walletAmount={walletAmount} total={estimatedTotal} />
      </div>
    </div>
  );
}

function AddressStep({ addresses, addressId, setAddressId }) {
  return (
    <div>
      <h3 className="font-display text-lg text-maroon-deep mb-4">Shipping Address</h3>
      <div className="flex flex-col gap-3">
        {addresses?.map((addr) => (
          <label
            key={addr.id}
            className={`border rounded-lg p-4 text-sm cursor-pointer ${
              addressId === addr.id ? "border-gold bg-yellow-50" : "border-black/10"
            }`}
          >
            <input
              type="radio"
              name="address"
              className="mr-3 accent-gold"
              checked={addressId === addr.id}
              onChange={() => setAddressId(addr.id)}
            />
            <strong>{addr.full_name}</strong> — {addr.line1}, {addr.city}, {addr.state} {addr.pincode}
          </label>
        ))}
        {!addresses?.length && (
          <p className="text-sm text-gray-500">No saved addresses yet — add one in your account settings.</p>
        )}
      </div>
    </div>
  );
}

function DeliveryStep() {
  return (
    <div>
      <h3 className="font-display text-lg text-maroon-deep mb-4">Delivery Method</h3>
      <div className="flex flex-col gap-3 text-sm">
        <label className="border border-gold bg-yellow-50 rounded-lg p-4">
          <input type="radio" name="delivery" defaultChecked className="mr-3 accent-gold" />
          Standard Delivery — Free (4–6 days)
        </label>
        <label className="border border-black/10 rounded-lg p-4">
          <input type="radio" name="delivery" className="mr-3 accent-gold" />
          Express Delivery — ₹299 (1–2 days)
        </label>
      </div>
    </div>
  );
}

function WalletStep({ wallet, useWallet, setUseWallet, couponCode, setCouponCode }) {
  return (
    <div>
      <h3 className="font-display text-lg text-maroon-deep mb-4">Wallet & Coupon</h3>
      <div className="flex justify-between items-center bg-yellow-50 border border-dashed border-gold rounded-lg p-4 mb-5 text-sm">
        <span>Use Wallet Balance (₹{wallet?.balance ?? 0} available)</span>
        <input type="checkbox" checked={useWallet} onChange={(e) => setUseWallet(e.target.checked)} className="accent-gold w-5 h-5" />
      </div>
      <input
        type="text"
        placeholder="Enter coupon code"
        value={couponCode}
        onChange={(e) => setCouponCode(e.target.value)}
        className="w-full border border-black/10 rounded-lg p-3 text-sm"
      />
    </div>
  );
}

function PaymentStep({ paymentMethod, setPaymentMethod }) {
  const methods = [
    { id: "upi", label: "UPI" },
    { id: "card", label: "Credit / Debit Card" },
    { id: "netbanking", label: "Net Banking" },
    { id: "wallet", label: "Wallet" },
    { id: "cod", label: "Cash on Delivery" },
  ];
  return (
    <div>
      <h3 className="font-display text-lg text-maroon-deep mb-4">Payment Method</h3>
      <div className="flex flex-col gap-3 text-sm">
        {methods.map((m) => (
          <label
            key={m.id}
            className={`border rounded-lg p-4 cursor-pointer ${
              paymentMethod === m.id ? "border-gold bg-yellow-50" : "border-black/10"
            }`}
          >
            <input
              type="radio"
              name="payment"
              className="mr-3 accent-gold"
              checked={paymentMethod === m.id}
              onChange={() => setPaymentMethod(m.id)}
            />
            {m.label}
          </label>
        ))}
      </div>
    </div>
  );
}

function ReviewStep({ cart, walletAmount, total, paymentMethod, error }) {
  return (
    <div>
      <h3 className="font-display text-lg text-maroon-deep mb-4">Review Your Order</h3>
      <ul className="text-sm divide-y divide-black/5 mb-4">
        {cart.items.map((item) => (
          <li key={item.id} className="flex justify-between py-2">
            <span>{item.product.name} × {item.quantity}</span>
            <span>₹{item.line_total}</span>
          </li>
        ))}
      </ul>
      <p className="text-sm text-gray-600">Paying via <strong>{paymentMethod.toUpperCase()}</strong></p>
      {walletAmount > 0 && <p className="text-sm text-gray-600">Wallet applied: ₹{walletAmount}</p>}
      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
    </div>
  );
}

function OrderSummary({ cart, walletAmount, total }) {
  return (
    <div className="bg-white border border-black/5 rounded-2xl p-6 h-fit">
      <h3 className="font-display text-base text-maroon-deep mb-4">Order Summary</h3>
      <div className="flex justify-between text-sm mb-2"><span>Subtotal</span><span>₹{cart.subtotal}</span></div>
      {walletAmount > 0 && (
        <div className="flex justify-between text-sm mb-2"><span>Wallet Applied</span><span>−₹{walletAmount}</span></div>
      )}
      <div className="flex justify-between text-base font-semibold text-maroon-deep border-t border-black/5 pt-3 mt-2">
        <span>Total</span><span>₹{total}</span>
      </div>
    </div>
  );
}
