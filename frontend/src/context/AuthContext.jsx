import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api/endpoints";
import { tokenStore } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tokenStore.getAccess()) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((res) => setProfile(res.data))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password) {
    const { data } = await authApi.login(username, password);
    tokenStore.set(data.access, data.refresh);
    const me = await authApi.me();
    setProfile(me.data);
    return me.data;
  }

  async function signup(payload) {
    // payload: { username, email, password, full_name, referral_code? }
    const { data } = await authApi.signup(payload);
    // Signup creates the profile; log in immediately after.
    await login(payload.username, payload.password);
    return data;
  }

  function logout() {
    tokenStore.clear();
    setProfile(null);
  }

  return (
    <AuthContext.Provider value={{ profile, loading, login, signup, logout, isAuthenticated: !!profile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
