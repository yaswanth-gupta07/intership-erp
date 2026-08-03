import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api";
import { useAuth } from "@/providers";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/table/DataTable";
function UsersPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const q = useQueryClient();
  const [edit, setEdit] = useState();
  const [remove, setRemove] = useState(null);
  const list = usePaginatedQuery("/users");
  const save = useMutation({
    mutationFn: async ({ id, body }) => id ? api.patch(`/users/${id}`, body) : api.post("/users", body),
    onSuccess: () => {
      toast.success(edit ? "User updated" : "User created with password");
      q.invalidateQueries({ queryKey: ["list", "/users"] });
      setEdit(void 0);
    },
    onError: (e) => toast.error(getErrorMessage(e))
  });
  const del = useMutation({
    mutationFn: (id) => api.delete(`/users/${id}`),
    onSuccess: () => {
      toast.success("User deleted");
      q.invalidateQueries({ queryKey: ["list", "/users"] });
      setRemove(null);
    },
    onError: (e) => toast.error(getErrorMessage(e))
  });
  return <div className="page"><PageHeader
    title="Users"
    description="Create administrator accounts with login credentials."
    action={isSuperAdmin ? <Button onClick={() => setEdit(null)}><Plus size={16} /> Add user
            </Button> : void 0}
  /><DataTable
    items={list.data?.items || []}
    loading={list.isLoading}
    columns={["name", "email", "role", "status"]}
    onEdit={isSuperAdmin ? setEdit : void 0}
    onDelete={isSuperAdmin ? setRemove : void 0}
  />{edit !== void 0 && isSuperAdmin && <UserForm
    initial={edit}
    busy={save.isPending}
    onClose={() => setEdit(void 0)}
    onSave={(body) => save.mutate({ id: edit ? String(edit._id || edit.id) : void 0, body })}
  />}<ConfirmDialog
    open={!!remove}
    onClose={() => setRemove(null)}
    onConfirm={() => remove && del.mutate(String(remove._id || remove.id))}
  /></div>;
}
function UserForm({
  initial,
  onClose,
  onSave,
  busy
}) {
  const [error, setError] = useState("");
  const isCreate = !initial;
  const submit = (e) => {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const role = String(fd.get("role") || "admin");
    const password = String(fd.get("password") || "");
    const confirmPassword = String(fd.get("confirmPassword") || "");
    if (isCreate) {
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Password and confirm password do not match.");
        return;
      }
    }
    const body = { name, email, role };
    if (isCreate) body.password = password;
    onSave(body);
  };
  return <Modal title={isCreate ? "Add user" : "Edit user"} onClose={onClose}><form className="form-grid two" onSubmit={submit}><Input label="Name" name="name" required defaultValue={String(initial?.name || "")} /><Input label="Email" name="email" type="email" required defaultValue={String(initial?.email || "")} /><label className="field"><span>Role</span><select name="role" defaultValue={String(initial?.role || "admin")} required><option value="admin">Admin</option><option value="faculty">Faculty</option><option value="student">Student</option></select></label>{isCreate && <><Input
    label="Create password"
    name="password"
    type="password"
    required
    minLength={8}
    placeholder="Minimum 8 characters"
    autoComplete="new-password"
  /><Input
    label="Confirm password"
    name="confirmPassword"
    type="password"
    required
    minLength={8}
    placeholder="Re-enter password"
    autoComplete="new-password"
  /></>}{error && <p className="error span-2">{error}</p>}<div className="form-actions span-2"><Button type="button" className="secondary" onClick={onClose}>
            Cancel
          </Button><Button disabled={busy}>{busy ? "Saving\u2026" : isCreate ? "Create user" : "Save changes"}</Button></div></form></Modal>;
}
export {
  UsersPage as default
};
