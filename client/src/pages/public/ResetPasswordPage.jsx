import { useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { api, getErrorMessage } from "@/lib/api";
import { toast } from "sonner";
function ResetPasswordPage() {
  const { token } = useParams();
  const [done, setDone] = useState(false);
  return <main className="auth-layout"><form className="auth-form" onSubmit={async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/reset-password/" + token, Object.fromEntries(new FormData(e.currentTarget)));
      setDone(true);
    } catch (x) {
      toast.error(getErrorMessage(x));
    }
  }}><h1>Set a new password</h1>{done ? <p>Password reset. You can sign in now.</p> : <><label className="field"><span>New password</span><input name="password" type="password" minLength={8} required /></label><button className="btn">Reset password</button></>}<NavLink to="/login">Back to login</NavLink></form></main>;
}
export {
  ResetPasswordPage as default
};
