import { useAuth } from "../context/AuthContext";
import { useReferralDashboard, useReferralTree } from "../hooks/useCatalog";

const LEVEL_REWARDS = { 1: 100, 2: 50, 3: 25, 4: 10 };

export default function ReferralDashboardPage() {
  const { profile } = useAuth();
  const { data: referral } = useReferralDashboard();
  const { data: tree } = useReferralTree();

  const shareLink = `${window.location.origin}/signup?ref=${profile?.referral_code}`;

  function copyCode() {
    navigator.clipboard.writeText(profile?.referral_code || "");
  }

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <span className="font-accent text-maroon">Referral & Wallet Rewards</span>
      <h1 className="font-display text-3xl text-maroon-deep mb-8">Invite Friends & Earn Rewards</h1>

      <div className="grid md:grid-cols-2 gap-8 mb-10">
        <div className="bg-gradient-to-br from-maroon-deep to-maroon rounded-2xl p-6 text-white">
          <p className="text-xs text-gold-soft tracking-wide mb-2">YOUR REFERRAL CODE</p>
          <div className="bg-white/10 border border-dashed border-gold-soft rounded-lg px-4 py-3 flex justify-between items-center font-accent text-lg mb-4">
            <span>{profile?.referral_code}</span>
            <button onClick={copyCode} className="text-sm">Copy</button>
          </div>
          <p className="text-xs text-gold-soft tracking-wide mb-2">SHARE VIA</p>
          <div className="flex gap-2">
            <ShareButton label="WhatsApp" url={`https://wa.me/?text=${encodeURIComponent(shareLink)}`} />
            <ShareButton label="Telegram" url={`https://t.me/share/url?url=${encodeURIComponent(shareLink)}`} />
            <ShareButton label="Facebook" url={`https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareLink)}`} />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {[1, 2, 3, 4].map((level) => (
            <div key={level} className="flex justify-between items-center bg-[#fdf9ef] border border-black/5 rounded-lg px-4 py-3 text-sm">
              <span>Level {level} — <b className="text-maroon-deep">₹{LEVEL_REWARDS[level]}</b> per referral</span>
              <span className="text-gold font-semibold">{referral?.counts_by_level?.[level] ?? 0} referrals</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-black/5 rounded-2xl p-6">
        <h3 className="font-display text-lg text-maroon-deep mb-4">Referral Tree</h3>
        {tree ? <TreeNode node={tree} isRoot /> : <p className="text-sm text-gray-400">Loading tree…</p>}
      </div>
    </div>
  );
}

function ShareButton({ label, url }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex-1 text-center bg-white/10 border border-white/20 rounded-lg py-2 text-xs"
    >
      {label}
    </a>
  );
}

function TreeNode({ node, isRoot }) {
  return (
    <div className="flex flex-col items-center">
      <div className={`rounded-lg px-4 py-2 text-sm mb-2 ${isRoot ? "bg-gold text-maroon-deep font-semibold" : "bg-maroon-deep text-white"}`}>
        {node.name}
      </div>
      {node.children?.length > 0 && (
        <div className="flex gap-6 border-t border-black/10 pt-4 mt-1">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} />
          ))}
        </div>
      )}
    </div>
  );
}
