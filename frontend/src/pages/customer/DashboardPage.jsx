import { useQuery } from "@tanstack/react-query";
import { WalletAPI } from "../../api/client";

export default function DashboardPage() {
  const { data: wallet } = useQuery({ queryKey: ["wallet"], queryFn: WalletAPI.me });
  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="font-display text-2xl text-maroon-deep mb-6">My Dashboard</h1>
      <div className="bg-white border border-maroon/10 rounded-2xl p-6 inline-block">
        <p className="text-sm text-gray-500">Wallet Balance</p>
        <p className="text-2xl font-semibold text-maroon-deep">₹{wallet?.balance ?? "—"}</p>
      </div>
    </div>
  );
}
