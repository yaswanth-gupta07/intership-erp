import { NavLink } from "react-router-dom";
import { GraduationCap, ChevronRight } from "lucide-react";
function LoginChooser() {
  return <main className="auth-layout"><NavLink className="brand" to="/"><GraduationCap />Edu Manage Pro</NavLink><div className="chooser"><span className="eyebrow">Secure portals</span><h1>Choose your workspace</h1>{["admin", "faculty", "student", "super-admin"].map((r) => <NavLink key={r} to={"/" + r + "/login"}><span>{r.replace("-", " ")} portal</span><ChevronRight /></NavLink>)}</div></main>;
}
export {
  LoginChooser as default
};
