import { useAuth } from "@/providers";
import { api, getErrorMessage } from "@/lib/api";
import { toast } from "sonner";
function ProfilePage() {
  const { user } = useAuth();
  const save = async (e) => {
    e.preventDefault();
    try {
      await api.patch("/auth/profile", Object.fromEntries(new FormData(e.currentTarget)));
      toast.success("Profile updated");
    } catch (x) {
      toast.error(getErrorMessage(x));
    }
  };
  const password = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/change-password", Object.fromEntries(new FormData(e.currentTarget)));
      toast.success("Password changed");
      e.currentTarget.reset();
    } catch (x) {
      toast.error(getErrorMessage(x));
    }
  };
  return <div className="page"><h1>Profile</h1><div className="two-cards"><form className="card form-grid" onSubmit={save}><h2>Personal details</h2><label className="field"><span>Name</span><input name="name" defaultValue={user?.name} /></label><label className="field"><span>Email</span><input name="email" type="email" defaultValue={user?.email} /></label><button className="btn">Save profile</button></form><form className="card form-grid" onSubmit={password}><h2>Change password</h2><label className="field"><span>Current password</span><input name="currentPassword" type="password" required /></label><label className="field"><span>New password</span><input name="newPassword" type="password" minLength={8} required /></label><button className="btn">Update password</button></form></div></div>;
}
export {
  ProfilePage as default
};
