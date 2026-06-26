import { useQuery } from "@tanstack/react-query";
import { ReferralAPI } from "../../api/client";

export default function ReferralDashboardPage() {
  const { data } = useQuery({ queryKey: ["referral-dashboard"], queryFn: ReferralAPI.dashboard });
  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="font-display text-2xl text-maroon-deep mb-6">Referral Dashboard</h1>
      {data && (
        <>
          <p className="mb-4">Your code: <b>{data.referral_code}</b></p>
          {data.levels.map((lv) => (
            <div key={lv.level} className="flex justify-between border-b border-maroon/10 py-2 text-sm">
              <span>Level {lv.level} — ₹{lv.reward_amount}</span>
              <span>{lv.rewarded_count} rewarded</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
