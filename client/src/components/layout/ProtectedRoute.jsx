import { Navigate } from "react-router-dom";
import { useAuth } from "@/providers";
import { AppShell } from "./AppShell";
function ProtectedRoute({ roles }) {
  const { user, ready } = useAuth();
  if (!ready) return <div className="loading-screen">Loading your workspace?</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={user.role === "super_admin" ? "/super-admin/dashboard" : "/unauthorized"} replace />;
  return <AppShell />;
}
export {
  ProtectedRoute
};
