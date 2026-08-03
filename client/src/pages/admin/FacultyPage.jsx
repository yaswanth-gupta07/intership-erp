import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { api, getErrorMessage, getList } from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/table/DataTable";
function FacultyPage() {
  const q = useQueryClient();
  const [edit, setEdit] = useState();
  const [remove, setRemove] = useState(null);
  const list = usePaginatedQuery("/faculty");
  const departments = useQuery({ queryKey: ["opts", "departments"], queryFn: () => getList("/departments", { limit: 100 }) });
  const save = useMutation({
    mutationFn: async ({ id, body }) => id ? api.patch(`/faculty/${id}`, body) : api.post("/faculty", body),
    onSuccess: (res) => {
      const temp = res.data?.data?.temporaryPassword;
      toast.success(temp ? `Faculty saved. Temporary password: ${temp}` : "Faculty saved");
      q.invalidateQueries({ queryKey: ["list", "/faculty"] });
      setEdit(void 0);
    },
    onError: (e) => toast.error(getErrorMessage(e))
  });
  const del = useMutation({
    mutationFn: (id) => api.delete(`/faculty/${id}`),
    onSuccess: () => {
      toast.success("Faculty deleted");
      q.invalidateQueries({ queryKey: ["list", "/faculty"] });
      setRemove(null);
    },
    onError: (e) => toast.error(getErrorMessage(e))
  });
  const rows = useMemo(
    () => (list.data?.items || []).map((f) => ({
      ...f,
      name: f.user?.name || f.name,
      email: f.user?.email || f.email,
      phone: f.user?.phone || f.phone,
      departmentName: f.department?.name || "\u2014"
    })),
    [list.data?.items]
  );
  return <div className="page"><PageHeader
    title="Faculty"
    description="Hire and manage faculty profiles linked to login accounts."
    action={<Button onClick={() => setEdit(null)}><Plus size={16} /> Add faculty
          </Button>}
  /><DataTable items={rows} loading={list.isLoading} columns={["employeeId", "name", "email", "designation", "departmentName", "status"]} onEdit={setEdit} onDelete={setRemove} />{edit !== void 0 && <FacultyForm
    initial={edit}
    departments={departments.data?.items || []}
    busy={save.isPending}
    onClose={() => setEdit(void 0)}
    onSave={(body) => save.mutate({ id: edit ? String(edit._id || edit.id) : void 0, body })}
  />}<ConfirmDialog open={!!remove} onClose={() => setRemove(null)} onConfirm={() => remove && del.mutate(String(remove._id || remove.id))} /></div>;
}
function FacultyForm({
  initial,
  departments,
  onClose,
  onSave,
  busy
}) {
  const user = initial?.user || {};
  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k) => String(fd.get(k) || "").trim();
    onSave({
      name: get("name"),
      email: get("email"),
      phone: get("phone"),
      password: get("password") || void 0,
      department: get("department") || void 0,
      designation: get("designation") || void 0,
      qualification: get("qualification") || void 0,
      experience: get("experience") ? Number(get("experience")) : void 0,
      salary: get("salary") ? Number(get("salary")) : void 0,
      joiningDate: get("joiningDate") || void 0
    });
  };
  return <Modal title={initial ? "Edit faculty" : "Add faculty"} onClose={onClose}><form className="form-grid two" onSubmit={submit}><Input label="Full name" name="name" required defaultValue={String(user.name || initial?.name || "")} /><Input label="Email" name="email" type="email" required defaultValue={String(user.email || initial?.email || "")} /><Input label="Phone" name="phone" type="tel" defaultValue={String(user.phone || initial?.phone || "")} />{!initial && <Input label="Temporary password (optional)" name="password" type="text" placeholder="Auto-generated if empty" />}<label className="field"><span>Department</span><select name="department" defaultValue={String(initial?.department?._id || initial?.department || "")}><option value="">Select department</option>{departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}</select></label><Input label="Designation" name="designation" defaultValue={String(initial?.designation || "")} /><Input label="Qualification" name="qualification" defaultValue={String(initial?.qualification || "")} /><Input label="Experience (years)" name="experience" type="number" defaultValue={String(initial?.experience ?? "")} /><Input label="Salary" name="salary" type="number" defaultValue={String(initial?.salary ?? "")} /><Input label="Joining date" name="joiningDate" type="date" defaultValue={initial?.joiningDate ? String(initial.joiningDate).slice(0, 10) : ""} /><div className="form-actions span-2"><Button type="button" className="secondary" onClick={onClose}>
            Cancel
          </Button><Button disabled={busy}>{busy ? "Saving\u2026" : "Save faculty"}</Button></div></form></Modal>;
}
export {
  FacultyPage as default
};
