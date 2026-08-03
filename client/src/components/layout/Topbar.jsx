import { Bell, Menu } from "lucide-react";
import { NavLink } from "react-router-dom";
import { GlobalSearch } from "./GlobalSearch";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "@/providers";
function Topbar({ onMenu }) {
  const { user } = useAuth();
  const base = user?.role === "super_admin" ? "super-admin" : user?.role;
  return <header className="topbar"><button className="mobile-menu icon-btn" onClick={onMenu}><Menu /></button><GlobalSearch /><div className="top-actions"><ThemeToggle /><NavLink className="icon-btn" to={"/" + base + "/notifications"}><Bell size={18} /></NavLink><NavLink className="avatar" to={"/" + base + "/profile"}>{user?.name[0]}</NavLink></div></header>;
}
export {
  Topbar
};
