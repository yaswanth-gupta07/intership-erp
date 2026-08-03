import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/providers";
import { getErrorMessage } from "@/lib/api";
import { toast } from "sonner";
function RoleLoginPage({ role }) {
  const { login } = useAuth();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const x = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await login(String(x.email), String(x.password), role, Boolean(x.remember));
      nav("/" + (role === "super_admin" ? "super-admin" : role) + "/dashboard");
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to sign in"));
    } finally {
      setBusy(false);
    }
  };
  return <main className="auth-layout"><NavLink className="brand" to="/">Edu Manage Pro</NavLink><form className="auth-form" onSubmit={submit}><span className="eyebrow">{role.replace("_", " ")} portal</span><h1>Welcome back</h1><label className="field"><span>Email</span><input name="email" type="email" required /></label><label className="field"><span>Password</span><input name="password" type="password" required /></label><label><input name="remember" type="checkbox" defaultChecked /> Remember me</label><button className="btn" disabled={busy}>{busy ? "Signing in\u2026" : "Sign in"}</button><NavLink to="/forgot-password">Forgot password?</NavLink></form></main>;
}
export {
  RoleLoginPage as default
};
