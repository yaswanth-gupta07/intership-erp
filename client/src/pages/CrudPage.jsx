import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/table/DataTable";
import { toast } from "sonner";
function CrudPage({ title, endpoint, fields, exportUrl, extra }) {
  const [edit, setEdit] = useState();
  const [remove, setRemove] = useState(null);
  const q = useQueryClient();
  const list = usePaginatedQuery(endpoint);
  const save = useMutation({ mutationFn: async ({ id, body }) => id ? api.patch(endpoint + "/" + id, body) : api.post(endpoint, body), onSuccess: () => {
    toast.success("Saved successfully");
    q.invalidateQueries({ queryKey: ["list", endpoint] });
    setEdit(void 0);
  }, onError: (e) => toast.error(getErrorMessage(e)) });
  const del = useMutation({ mutationFn: (id) => api.delete(endpoint + "/" + id), onSuccess: () => {
    toast.success("Deleted");
    q.invalidateQueries({ queryKey: ["list", endpoint] });
    setRemove(null);
  }, onError: (e) => toast.error(getErrorMessage(e)) });
  return <div className="page"><PageHeader title={title} description={"Manage live " + title.toLowerCase() + " records."} action={<Button onClick={() => setEdit(null)}><Plus size={16} />Add {title.slice(0, -1)}</Button>} />{extra}<DataTable items={list.data?.items || []} loading={list.isLoading} onEdit={setEdit} onDelete={setRemove} onExport={exportUrl ? () => window.open((import.meta.env.VITE_API_URL || "/api/v1") + exportUrl, "_blank") : void 0} />{edit !== void 0 && <RecordForm title={title} fields={fields} initial={edit} onClose={() => setEdit(void 0)} onSave={(body) => save.mutate({ id: edit ? String(edit._id || edit.id) : void 0, body })} busy={save.isPending} />}<ConfirmDialog open={!!remove} onClose={() => setRemove(null)} onConfirm={() => remove && del.mutate(String(remove._id || remove.id))} /></div>;
}
function RecordForm({ title, fields, initial, onClose, onSave, busy }) {
  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSave(Object.fromEntries([...fd].map(([k, v]) => [k, String(v).trim()])));
  };
  return <Modal title={(initial ? "Edit " : "Add ") + title.slice(0, -1)} onClose={onClose}><form className="form-grid" onSubmit={submit}>{fields.map((f) => f.type === "textarea" ? <Textarea key={f.key} label={f.label} name={f.key} required defaultValue={String(initial?.[f.key] || "")} /> : f.type === "select" ? <label className="field" key={f.key}><span>{f.label}</span><select name={f.key} required defaultValue={String(initial?.[f.key] || "")}><option value="">Select {f.label}</option>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label> : <Input key={f.key} label={f.label} name={f.key} type={f.type || "text"} required defaultValue={String(initial?.[f.key] || "")} />)}<div className="form-actions"><Button type="button" className="secondary" onClick={onClose}>Cancel</Button><Button disabled={busy}>{busy ? "Saving\u2026" : "Save changes"}</Button></div></form></Modal>;
}
export {
  CrudPage
};
