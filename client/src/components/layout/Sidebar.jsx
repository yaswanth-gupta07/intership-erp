import { NavLink, useNavigate } from "react-router-dom";
import { GraduationCap, LayoutDashboard, Users, BookOpen, Settings, ClipboardCheck, FileText, LogOut, Building2 } from "lucide-react";
import { useAuth } from "@/providers";
const links = { "admin": [["dashboard", "Dashboard"], ["students", "Students"], ["faculty", "Faculty"], ["departments", "Departments"], ["courses", "Courses"], ["subjects", "Subjects"], ["academic", "Academic"], ["attendance", "Attendance"], ["fees", "Fees"], ["library", "Library"], ["hostel", "Hostel"], ["transport", "Transport"], ["events", "Events"], ["assignments", "Assignments"], ["exams", "Exams"], ["timetable", "Timetable"], ["notices", "Notices"], ["reports", "Reports"], ["id-cards", "ID Cards"], ["users", "Users"], ["settings", "Settings"], ["audit-logs", "Audit logs"], ["profile", "Profile"]], "faculty": [["dashboard", "Dashboard"], ["attendance", "Attendance"], ["grades", "Grades"], ["assignments", "Assignments"], ["timetable", "Timetable"], ["notices", "Notices"], ["profile", "Profile"]], "student": [["dashboard", "Dashboard"], ["attendance", "Attendance"], ["fees", "Fees"], ["grades", "Grades"], ["assignments", "Assignments"], ["timetable", "Timetable"], ["id-card", "ID Card"], ["profile", "Profile"]], "super_admin": [["dashboard", "Dashboard"], ["users", "Users"], ["settings", "Settings"], ["academic", "Academic"], ["departments", "Departments"], ["audit-logs", "Audit logs"], ["profile", "Profile"]] };
const icons = { dashboard: LayoutDashboard, students: Users, faculty: Users, departments: Building2, courses: BookOpen, subjects: BookOpen, attendance: ClipboardCheck, settings: Settings, profile: Users };
function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  if (!user) return null;
  const base = user.role === "super_admin" ? "super-admin" : user.role;
  return <aside className={"sidebar " + (open ? "open" : "")}><NavLink className="brand" to={"/" + base + "/dashboard"}><GraduationCap />Edu Manage Pro</NavLink><nav>{links[user.role].map(([path, label]) => {
    const Icon = icons[path] || FileText;
    return <NavLink key={path} to={"/" + base + "/" + path} onClick={onClose}><Icon size={18} />{label}</NavLink>;
  })}</nav><button className="sidebar-logout" onClick={() => logout().then(() => nav("/"))}><LogOut size={18} />Sign out</button></aside>;
}
export {
  Sidebar
};
