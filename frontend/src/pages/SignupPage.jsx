import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    full_name: "",
    referral_code: searchParams.get("ref") || "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signup(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create your account. Please check the details and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-8 py-16">
      <h1 className="font-display text-3xl text-maroon-deep mb-2 text-center">Join Cloud Fashion</h1>
      <p className="text-sm text-gray-500 text-center mb-8">
        Create an account to shop, earn wallet rewards, and track your orders.
      </p>

      <form onSubmit={handleSubmit} className="bg-white border border-black/5 rounded-2xl p-8 flex flex-col gap-4">
        <Field label="Full Name" value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} />
        <Field label="Username" value={form.username} onChange={(v) => setForm({ ...form, username: v })} required />
        <Field type="email" label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
        <Field type="password" label="Password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />
        <Field
          label="Referral Code (optional)"
          value={form.referral_code}
          onChange={(v) => setForm({ ...form, referral_code: v })}
          placeholder="e.g. CLOUD-AMIRA28"
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={loading} className="bg-gold text-maroon-deep font-semibold rounded-lg py-3 text-sm disabled:opacity-50">
          {loading ? "Creating account…" : "Create Account"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account? <Link to="/login" className="text-maroon underline">Login</Link>
      </p>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required, placeholder }) {
  return (
    <label className="text-xs text-gray-500 flex flex-col gap-1.5">
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="border border-black/10 rounded-lg px-4 py-3 text-sm text-ink"
      />
    </label>
  );
}
