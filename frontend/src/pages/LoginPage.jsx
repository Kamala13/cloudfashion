import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(form.username, form.password);
      navigate(location.state?.from?.pathname || "/dashboard");
    } catch {
      setError("Invalid username or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-8 py-20">
      <h1 className="font-display text-3xl text-maroon-deep mb-2 text-center">Welcome Back</h1>
      <p className="text-sm text-gray-500 text-center mb-8">Login to your Cloud Fashion account</p>

      <form onSubmit={handleSubmit} className="bg-white border border-black/5 rounded-2xl p-8 flex flex-col gap-4">
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          className="border border-black/10 rounded-lg px-4 py-3 text-sm"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="border border-black/10 rounded-lg px-4 py-3 text-sm"
          required
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={loading} className="bg-gold text-maroon-deep font-semibold rounded-lg py-3 text-sm disabled:opacity-50">
          {loading ? "Logging in…" : "Login"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        New to Cloud Fashion? <Link to="/signup" className="text-maroon underline">Create an account</Link>
      </p>
    </div>
  );
}
