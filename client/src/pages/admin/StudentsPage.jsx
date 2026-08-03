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
function StudentsPage() {
  const q = useQueryClient();
  const [edit, setEdit] = useState();
  const [remove, setRemove] = useState(null);
  const list = usePaginatedQuery("/students");
  const departments = useQuery({ queryKey: ["opts", "departments"], queryFn: () => getList("/departments", { limit: 100 }) });
  const courses = useQuery({ queryKey: ["opts", "courses"], queryFn: () => getList("/courses", { limit: 100 }) });
  const save = useMutation({
    mutationFn: async ({ id, body }) => id ? api.patch(`/students/${id}`, body) : api.post("/students", body),
    onSuccess: (res) => {
      const phonePwd = res.data?.data?.temporaryPassword;
      toast.success(
        phonePwd ? `Student admitted. Default password is phone: ${phonePwd}` : "Student saved"
      );
      q.invalidateQueries({ queryKey: ["list", "/students"] });
      setEdit(void 0);
    },
    onError: (e) => toast.error(getErrorMessage(e))
  });
  const del = useMutation({
    mutationFn: (id) => api.delete(`/students/${id}`),
    onSuccess: () => {
      toast.success("Student deleted");
      q.invalidateQueries({ queryKey: ["list", "/students"] });
      setRemove(null);
    },
    onError: (e) => toast.error(getErrorMessage(e))
  });
  const deactivate = useMutation({
    mutationFn: (id) => api.patch(`/students/${id}/deactivate`),
    onSuccess: () => {
      toast.success("Student deactivated");
      q.invalidateQueries({ queryKey: ["list", "/students"] });
    },
    onError: (e) => toast.error(getErrorMessage(e))
  });
  const generateId = useMutation({
    mutationFn: () => api.get("/students/generate-id"),
    onSuccess: (r) => toast.success(`Next student ID: ${r.data.data.studentId}`),
    onError: (e) => toast.error(getErrorMessage(e))
  });
  const rows = useMemo(
    () => (list.data?.items || []).map((s) => ({
      ...s,
      name: s.user?.name || s.name,
      email: s.user?.email || s.email,
      phone: s.user?.phone || s.phone,
      departmentName: s.department?.name || "\u2014",
      courseName: s.course?.name || "\u2014"
    })),
    [list.data?.items]
  );
  return <div className="page"><PageHeader
    title="Students"
    description="Admit, update, and manage student records with live MongoDB persistence."
    action={<div className="header-actions"><Button className="secondary" onClick={() => generateId.mutate()}>
              Generate ID
            </Button><Button
      className="secondary"
      onClick={() => {
        api.get("/students/export", { responseType: "blob" }).then((res) => {
          const url = URL.createObjectURL(res.data);
          const a = document.createElement("a");
          a.href = url;
          a.download = "students.xlsx";
          a.click();
          URL.revokeObjectURL(url);
        }).catch((e) => toast.error(getErrorMessage(e, "Export failed")));
      }}
    >
              Export Excel
            </Button><Button onClick={() => setEdit(null)}><Plus size={16} /> Admit student
            </Button></div>}
  /><DataTable
    items={rows}
    loading={list.isLoading}
    columns={["studentId", "name", "email", "departmentName", "courseName", "rollNumber", "status"]}
    onEdit={setEdit}
    onDelete={setRemove}
    extraActions={(item) => <button className="link-btn" onClick={() => deactivate.mutate(String(item._id || item.id))}>
            Deactivate
          </button>}
  />{edit !== void 0 && <StudentForm
    initial={edit}
    departments={departments.data?.items || []}
    courses={courses.data?.items || []}
    busy={save.isPending}
    onClose={() => setEdit(void 0)}
    onSave={(body) => save.mutate({ id: edit ? String(edit._id || edit.id) : void 0, body })}
  />}<ConfirmDialog open={!!remove} onClose={() => setRemove(null)} onConfirm={() => remove && del.mutate(String(remove._id || remove.id))} /></div>;
}
function StudentForm({
  initial,
  departments,
  courses,
  onClose,
  onSave,
  busy
}) {
  const user = initial?.user || {};
  const guardian = initial?.guardian || {};
  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k) => String(fd.get(k) || "").trim();
    onSave({
      name: get("name"),
      email: get("email"),
      phone: get("phone"),
      department: get("department") || void 0,
      course: get("course") || void 0,
      rollNumber: get("rollNumber") || void 0,
      batch: get("batch") || void 0,
      bloodGroup: get("bloodGroup") || void 0,
      admissionDate: get("admissionDate") || void 0,
      guardian: {
        name: get("guardianName") || void 0,
        phone: get("guardianPhone") || void 0,
        email: get("guardianEmail") || void 0,
        relation: get("guardianRelation") || void 0
      },
      emergencyContact: {
        name: get("emergencyName") || void 0,
        phone: get("emergencyPhone") || void 0,
        relation: get("emergencyRelation") || void 0
      }
    });
  };
  return <Modal title={initial ? "Edit student" : "Admit student"} onClose={onClose}><form className="form-grid two" onSubmit={submit}><Input label="Full name" name="name" required defaultValue={String(user.name || initial?.name || "")} /><Input label="Email" name="email" type="email" required defaultValue={String(user.email || initial?.email || "")} /><Input
    label={initial ? "Phone" : "Phone (default login password)"}
    name="phone"
    type="tel"
    required={!initial}
    minLength={8}
    placeholder="Used as student login password"
    defaultValue={String(user.phone || initial?.phone || "")}
  />{!initial && <p className="muted span-2" style={{ margin: 0 }}>
            Student portal password will be this phone number.
          </p>}<label className="field"><span>Department</span><select name="department" defaultValue={String(initial?.department?._id || initial?.department || "")}><option value="">Select department</option>{departments.map((d) => <option key={d._id} value={d._id}>{d.name} {d.code ? `(${d.code})` : ""}</option>)}</select></label><label className="field"><span>Course</span><select name="course" defaultValue={String(initial?.course?._id || initial?.course || "")}><option value="">Select course</option>{courses.map((c) => <option key={c._id} value={c._id}>{c.name} {c.code ? `(${c.code})` : ""}</option>)}</select></label><Input label="Roll number" name="rollNumber" defaultValue={String(initial?.rollNumber || "")} /><Input label="Batch" name="batch" defaultValue={String(initial?.batch || "")} /><Input label="Blood group" name="bloodGroup" defaultValue={String(initial?.bloodGroup || "")} /><Input label="Admission date" name="admissionDate" type="date" defaultValue={initial?.admissionDate ? String(initial.admissionDate).slice(0, 10) : ""} /><Input label="Guardian name" name="guardianName" defaultValue={String(guardian.name || "")} /><Input label="Guardian phone" name="guardianPhone" type="tel" defaultValue={String(guardian.phone || "")} /><Input label="Guardian email" name="guardianEmail" type="email" defaultValue={String(guardian.email || "")} /><Input label="Guardian relation" name="guardianRelation" defaultValue={String(guardian.relation || "")} /><Input label="Emergency contact" name="emergencyName" defaultValue={String(initial?.emergencyContact?.name || "")} /><Input label="Emergency phone" name="emergencyPhone" type="tel" defaultValue={String(initial?.emergencyContact?.phone || "")} /><div className="form-actions span-2"><Button type="button" className="secondary" onClick={onClose}>
            Cancel
          </Button><Button disabled={busy}>{busy ? "Saving\u2026" : "Save student"}</Button></div></form></Modal>;
}
export {
  StudentsPage as default
};
