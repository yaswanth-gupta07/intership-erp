import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
function AppShell() {
  const [open, setOpen] = useState(false);
  return <div className="app-shell"><Sidebar open={open} onClose={() => setOpen(false)} /><main><Topbar onMenu={() => setOpen(true)} /><Outlet /></main></div>;
}
export {
  AppShell
};
