import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage, getList } from '@/lib/api';
import { usePaginatedQuery } from '@/hooks/usePaginatedQuery';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type RecordItem } from '@/components/table/DataTable';

type Option = { _id: string; name: string; code?: string };

export default function FacultyPage() {
  const q = useQueryClient();
  const [edit, setEdit] = useState<RecordItem | null | undefined>();
  const [remove, setRemove] = useState<RecordItem | null>(null);
  const list = usePaginatedQuery<RecordItem>('/faculty');
  const departments = useQuery({ queryKey: ['opts', 'departments'], queryFn: () => getList<Option>('/departments', { limit: 100 }) });

  const save = useMutation({
    mutationFn: async ({ id, body }: { id?: string; body: Record<string, unknown> }) =>
      id ? api.patch(`/faculty/${id}`, body) : api.post('/faculty', body),
    onSuccess: (res) => {
      const temp = res.data?.data?.temporaryPassword;
      toast.success(temp ? `Faculty saved. Temporary password: ${temp}` : 'Faculty saved');
      q.invalidateQueries({ queryKey: ['list', '/faculty'] });
      setEdit(undefined);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/faculty/${id}`),
    onSuccess: () => {
      toast.success('Faculty deleted');
      q.invalidateQueries({ queryKey: ['list', '/faculty'] });
      setRemove(null);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const rows = useMemo(
    () =>
      (list.data?.items || []).map((f) => ({
        ...f,
        name: (f.user as RecordItem)?.name || f.name,
        email: (f.user as RecordItem)?.email || f.email,
        phone: (f.user as RecordItem)?.phone || f.phone,
        departmentName: (f.department as RecordItem)?.name || '—',
      })),
    [list.data?.items],
  );

  return (
    <div className="page">
      <PageHeader
        title="Faculty"
        description="Hire and manage faculty profiles linked to login accounts."
        action={
          <Button onClick={() => setEdit(null)}>
            <Plus size={16} /> Add faculty
          </Button>
        }
      />
      <DataTable items={rows} loading={list.isLoading} columns={['employeeId', 'name', 'email', 'designation', 'departmentName', 'status']} onEdit={setEdit} onDelete={setRemove} />
      {edit !== undefined && (
        <FacultyForm
          initial={edit}
          departments={departments.data?.items || []}
          busy={save.isPending}
          onClose={() => setEdit(undefined)}
          onSave={(body) => save.mutate({ id: edit ? String(edit._id || edit.id) : undefined, body })}
        />
      )}
      <ConfirmDialog open={!!remove} onClose={() => setRemove(null)} onConfirm={() => remove && del.mutate(String(remove._id || remove.id))} />
    </div>
  );
}

function FacultyForm({
  initial,
  departments,
  onClose,
  onSave,
  busy,
}: {
  initial: RecordItem | null;
  departments: Option[];
  onClose: () => void;
  onSave: (body: Record<string, unknown>) => void;
  busy: boolean;
}) {
  const user = (initial?.user as RecordItem) || {};
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) || '').trim();
    onSave({
      name: get('name'),
      email: get('email'),
      phone: get('phone'),
      password: get('password') || undefined,
      department: get('department') || undefined,
      designation: get('designation') || undefined,
      qualification: get('qualification') || undefined,
      experience: get('experience') ? Number(get('experience')) : undefined,
      salary: get('salary') ? Number(get('salary')) : undefined,
      joiningDate: get('joiningDate') || undefined,
    });
  };

  return (
    <Modal title={initial ? 'Edit faculty' : 'Add faculty'} onClose={onClose}>
      <form className="form-grid two" onSubmit={submit}>
        <Input label="Full name" name="name" required defaultValue={String(user.name || initial?.name || '')} />
        <Input label="Email" name="email" type="email" required defaultValue={String(user.email || initial?.email || '')} />
        <Input label="Phone" name="phone" type="tel" defaultValue={String(user.phone || initial?.phone || '')} />
        {!initial && <Input label="Temporary password (optional)" name="password" type="text" placeholder="Auto-generated if empty" />}
        <label className="field">
          <span>Department</span>
          <select name="department" defaultValue={String((initial?.department as RecordItem)?._id || initial?.department || '')}>
            <option value="">Select department</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <Input label="Designation" name="designation" defaultValue={String(initial?.designation || '')} />
        <Input label="Qualification" name="qualification" defaultValue={String(initial?.qualification || '')} />
        <Input label="Experience (years)" name="experience" type="number" defaultValue={String(initial?.experience ?? '')} />
        <Input label="Salary" name="salary" type="number" defaultValue={String(initial?.salary ?? '')} />
        <Input label="Joining date" name="joiningDate" type="date" defaultValue={initial?.joiningDate ? String(initial.joiningDate).slice(0, 10) : ''} />
        <div className="form-actions span-2">
          <Button type="button" className="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy}>{busy ? 'Saving…' : 'Save faculty'}</Button>
        </div>
      </form>
    </Modal>
  );
}
