import { useMemo, useState } from "react";
import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api, getErrorMessage, getList } from "@/lib/api";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/table/DataTable";
import { toast } from "sonner";

function fieldValue(initial, key) {
  const raw = initial?.[key];
  if (raw == null) return "";
  if (typeof raw === "object") return String(raw._id || raw.id || "");
  return String(raw);
}

function CrudPage({
  title,
  endpoint,
  fields = [],
  exportUrl,
  extra,
  columns,
  description,
  readOnly = false,
  canCreate,
  canEdit,
  canDelete,
}) {
  const allowCreate = canCreate ?? !readOnly;
  const allowEdit = canEdit ?? !readOnly;
  const allowDelete = canDelete ?? !readOnly;
  const [edit, setEdit] = useState();
  const [remove, setRemove] = useState(null);
  const q = useQueryClient();
  const list = usePaginatedQuery(endpoint);

  const optionEndpoints = useMemo(
    () => [...new Set((fields || []).filter((f) => f.optionsEndpoint).map((f) => f.optionsEndpoint))],
    [fields],
  );

  const optionQueries = useQueries({
    queries: optionEndpoints.map((ep) => ({
      queryKey: ["opts", ep],
      queryFn: () => getList(ep, { limit: 100 }),
      staleTime: 60_000,
    })),
  });

  const optionsByEndpoint = useMemo(() => {
    const map = {};
    optionEndpoints.forEach((ep, i) => {
      map[ep] = optionQueries[i]?.data?.items || [];
    });
    return map;
  }, [optionEndpoints, optionQueries]);

  const save = useMutation({
    mutationFn: async ({ id, body }) => (id ? api.patch(endpoint + "/" + id, body) : api.post(endpoint, body)),
    onSuccess: () => {
      toast.success("Saved successfully");
      q.invalidateQueries({ queryKey: ["list", endpoint] });
      setEdit(void 0);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const del = useMutation({
    mutationFn: (id) => api.delete(endpoint + "/" + id),
    onSuccess: () => {
      toast.success("Deleted");
      q.invalidateQueries({ queryKey: ["list", endpoint] });
      setRemove(null);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="page">
      <PageHeader
        title={title}
        description={description || (readOnly ? `View your ${title.toLowerCase()}.` : `Manage live ${title.toLowerCase()} records.`)}
        action={
          allowCreate ? (
            <Button onClick={() => setEdit(null)}>
              <Plus size={16} />
              Add {title.endsWith("s") ? title.slice(0, -1) : title}
            </Button>
          ) : null
        }
      />
      {extra}
      <DataTable
        items={list.data?.items || []}
        loading={list.isLoading}
        columns={columns}
        onEdit={allowEdit ? setEdit : undefined}
        onDelete={allowDelete ? setRemove : undefined}
        onExport={exportUrl ? () => window.open((import.meta.env.VITE_API_URL || "/api/v1") + exportUrl, "_blank") : void 0}
      />
      {allowCreate || allowEdit
        ? edit !== void 0 && (
            <RecordForm
              title={title}
              fields={fields}
              initial={edit}
              optionsByEndpoint={optionsByEndpoint}
              onClose={() => setEdit(void 0)}
              onSave={(body) => save.mutate({ id: edit ? String(edit._id || edit.id) : void 0, body })}
              busy={save.isPending}
            />
          )
        : null}
      {allowDelete ? (
        <ConfirmDialog open={!!remove} onClose={() => setRemove(null)} onConfirm={() => remove && del.mutate(String(remove._id || remove.id))} />
      ) : null}
    </div>
  );
}

function RecordForm({ title, fields, initial, optionsByEndpoint, onClose, onSave, busy }) {
  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {};
    for (const f of fields) {
      const raw = String(fd.get(f.key) ?? "").trim();
      if (!raw) {
        if (f.required === false) continue;
        body[f.key] = raw;
        continue;
      }
      if (f.type === "number") body[f.key] = Number(raw);
      else body[f.key] = raw;
    }
    onSave(body);
  };

  return (
    <Modal title={(initial ? "Edit " : "Add ") + title.slice(0, -1)} onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        {fields.map((f) => {
          const required = f.required !== false;
          if (f.type === "textarea") {
            return <Textarea key={f.key} label={f.label} name={f.key} required={required} defaultValue={String(initial?.[f.key] || "")} />;
          }
          if (f.type === "select" || f.optionsEndpoint) {
            const options =
              f.options ||
              (f.optionsEndpoint
                ? (optionsByEndpoint[f.optionsEndpoint] || []).map((item) => ({
                    value: String(item._id || item.id),
                    label: [item.name || item.title, item.code].filter(Boolean).join(" · "),
                  }))
                : []);
            return (
              <label className="field" key={f.key}>
                <span>{f.label}</span>
                <select name={f.key} required={required} defaultValue={fieldValue(initial, f.key)}>
                  <option value="">Select {f.label}</option>
                  {options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            );
          }
          return (
            <Input
              key={f.key}
              label={f.label}
              name={f.key}
              type={f.type || "text"}
              required={required}
              defaultValue={String(initial?.[f.key] ?? "")}
            />
          );
        })}
        <div className="form-actions">
          <Button type="button" className="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy}>{busy ? "Saving\u2026" : "Save changes"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export { CrudPage };
