import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { orderApi } from "../api/endpoints";

export default function OrderSuccessPage() {
  const { orderNumber } = useParams();

  // Orders are listed by id in the API; in production you'd add a
  // lookup-by-order_number endpoint. Demo falls back to static copy if not found.
  const { data: orders } = useQuery({
    queryKey: ["orders"],
    queryFn: () => orderApi.list().then((r) => r.data),
  });
  const order = orders?.find((o) => o.order_number === orderNumber);

  return (
    <div className="max-w-lg mx-auto px-8 py-20 text-center">
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gold-soft to-gold mx-auto mb-6 flex items-center justify-center text-3xl text-maroon-deep">
        ✓
      </div>
      <h2 className="font-display text-3xl text-maroon-deep mb-3">Order Placed Successfully</h2>
      <p className="text-[#6a5a5a] mb-8">
        Thank you for shopping with Cloud Fashion. A confirmation has been sent to your email, and your
        jewellery is being prepared with care.
      </p>

      <div className="bg-white border border-black/5 rounded-2xl p-6 text-left mb-8 text-sm">
        <Row label="Order Number" value={`#${orderNumber}`} />
        <Row label="Status" value={order?.status || "Processing"} />
        <Row label="Payment" value={order?.payment_method?.toUpperCase() || "—"} />
        <div className="border-t border-black/5 pt-3 mt-2 flex justify-between font-semibold text-maroon-deep">
          <span>Amount Paid</span><span>₹{order?.grand_total ?? "—"}</span>
        </div>
      </div>

      <Link to="/dashboard" className="bg-gold text-maroon-deep px-6 py-3 rounded font-semibold text-sm">
        Track Your Order
      </Link>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between mb-2">
      <span className="text-gray-400">{label}</span><span>{value}</span>
    </div>
  );
}
