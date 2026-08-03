import { useState } from "react";
import { NavLink } from "react-router-dom";
import { api, getErrorMessage } from "@/lib/api";
import { toast } from "sonner";
function ForgotPasswordPage() {
  const [done, setDone] = useState(false);
  return <main className="auth-layout"><form className="auth-form" onSubmit={async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/forgot-password", Object.fromEntries(new FormData(e.currentTarget)));
      setDone(true);
    } catch (x) {
      toast.error(getErrorMessage(x));
    }
  }}><h1>Reset your password</h1>{done ? <p>Check your email for reset instructions.</p> : <><label className="field"><span>Email</span><input name="email" type="email" required /></label><button className="btn">Send instructions</button></>}<NavLink to="/login">Back to login</NavLink></form></main>;
}
export {
  ForgotPasswordPage as default
};
