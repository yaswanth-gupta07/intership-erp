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

export default function StudentsPage() {
  const q = useQueryClient();
  const [edit, setEdit] = useState<RecordItem | null | undefined>();
  const [remove, setRemove] = useState<RecordItem | null>(null);
  const list = usePaginatedQuery<RecordItem>('/students');
  const departments = useQuery({ queryKey: ['opts', 'departments'], queryFn: () => getList<Option>('/departments', { limit: 100 }) });
  const courses = useQuery({ queryKey: ['opts', 'courses'], queryFn: () => getList<Option>('/courses', { limit: 100 }) });

  const save = useMutation({
    mutationFn: async ({ id, body }: { id?: string; body: Record<string, unknown> }) =>
      id ? api.patch(`/students/${id}`, body) : api.post('/students', body),
    onSuccess: (res) => {
      const phonePwd = res.data?.data?.temporaryPassword;
      toast.success(
        phonePwd
          ? `Student admitted. Default password is phone: ${phonePwd}`
          : 'Student saved',
      );
      q.invalidateQueries({ queryKey: ['list', '/students'] });
      setEdit(undefined);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/students/${id}`),
    onSuccess: () => {
      toast.success('Student deleted');
      q.invalidateQueries({ queryKey: ['list', '/students'] });
      setRemove(null);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const deactivate = useMutation({
    mutationFn: (id: string) => api.patch(`/students/${id}/deactivate`),
    onSuccess: () => {
      toast.success('Student deactivated');
      q.invalidateQueries({ queryKey: ['list', '/students'] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const generateId = useMutation({
    mutationFn: () => api.get('/students/generate-id'),
    onSuccess: (r) => toast.success(`Next student ID: ${r.data.data.studentId}`),
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const rows = useMemo(
    () =>
      (list.data?.items || []).map((s) => ({
        ...s,
        name: (s.user as RecordItem)?.name || s.name,
        email: (s.user as RecordItem)?.email || s.email,
        phone: (s.user as RecordItem)?.phone || s.phone,
        departmentName: (s.department as RecordItem)?.name || '—',
        courseName: (s.course as RecordItem)?.name || '—',
      })),
    [list.data?.items],
  );

  return (
    <div className="page">
      <PageHeader
        title="Students"
        description="Admit, update, and manage student records with live MongoDB persistence."
        action={
          <div className="header-actions">
            <Button className="secondary" onClick={() => generateId.mutate()}>
              Generate ID
            </Button>
            <Button
              className="secondary"
              onClick={() => {
                api
                  .get('/students/export', { responseType: 'blob' })
                  .then((res) => {
                    const url = URL.createObjectURL(res.data);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'students.xlsx';
                    a.click();
                    URL.revokeObjectURL(url);
                  })
                  .catch((e) => toast.error(getErrorMessage(e, 'Export failed')));
              }}
            >
              Export Excel
            </Button>
            <Button onClick={() => setEdit(null)}>
              <Plus size={16} /> Admit student
            </Button>
          </div>
        }
      />

      <DataTable
        items={rows}
        loading={list.isLoading}
        columns={['studentId', 'name', 'email', 'departmentName', 'courseName', 'rollNumber', 'status']}
        onEdit={setEdit}
        onDelete={setRemove}
        extraActions={(item) => (
          <button className="link-btn" onClick={() => deactivate.mutate(String(item._id || item.id))}>
            Deactivate
          </button>
        )}
      />

      {edit !== undefined && (
        <StudentForm
          initial={edit}
          departments={departments.data?.items || []}
          courses={courses.data?.items || []}
          busy={save.isPending}
          onClose={() => setEdit(undefined)}
          onSave={(body) => save.mutate({ id: edit ? String(edit._id || edit.id) : undefined, body })}
        />
      )}

      <ConfirmDialog open={!!remove} onClose={() => setRemove(null)} onConfirm={() => remove && del.mutate(String(remove._id || remove.id))} />
    </div>
  );
}

function StudentForm({
  initial,
  departments,
  courses,
  onClose,
  onSave,
  busy,
}: {
  initial: RecordItem | null;
  departments: Option[];
  courses: Option[];
  onClose: () => void;
  onSave: (body: Record<string, unknown>) => void;
  busy: boolean;
}) {
  const user = (initial?.user as RecordItem) || {};
  const guardian = (initial?.guardian as RecordItem) || {};

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) || '').trim();
    onSave({
      name: get('name'),
      email: get('email'),
      phone: get('phone'),
      department: get('department') || undefined,
      course: get('course') || undefined,
      rollNumber: get('rollNumber') || undefined,
      batch: get('batch') || undefined,
      bloodGroup: get('bloodGroup') || undefined,
      admissionDate: get('admissionDate') || undefined,
      guardian: {
        name: get('guardianName') || undefined,
        phone: get('guardianPhone') || undefined,
        email: get('guardianEmail') || undefined,
        relation: get('guardianRelation') || undefined,
      },
      emergencyContact: {
        name: get('emergencyName') || undefined,
        phone: get('emergencyPhone') || undefined,
        relation: get('emergencyRelation') || undefined,
      },
    });
  };

  return (
    <Modal title={initial ? 'Edit student' : 'Admit student'} onClose={onClose}>
      <form className="form-grid two" onSubmit={submit}>
        <Input label="Full name" name="name" required defaultValue={String(user.name || initial?.name || '')} />
        <Input label="Email" name="email" type="email" required defaultValue={String(user.email || initial?.email || '')} />
        <Input
          label={initial ? 'Phone' : 'Phone (default login password)'}
          name="phone"
          type="tel"
          required={!initial}
          minLength={8}
          placeholder="Used as student login password"
          defaultValue={String(user.phone || initial?.phone || '')}
        />
        {!initial && (
          <p className="muted span-2" style={{ margin: 0 }}>
            Student portal password will be this phone number.
          </p>
        )}
        <label className="field">
          <span>Department</span>
          <select name="department" defaultValue={String((initial?.department as RecordItem)?._id || initial?.department || '')}>
            <option value="">Select department</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} {d.code ? `(${d.code})` : ''}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Course</span>
          <select name="course" defaultValue={String((initial?.course as RecordItem)?._id || initial?.course || '')}>
            <option value="">Select course</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} {c.code ? `(${c.code})` : ''}
              </option>
            ))}
          </select>
        </label>
        <Input label="Roll number" name="rollNumber" defaultValue={String(initial?.rollNumber || '')} />
        <Input label="Batch" name="batch" defaultValue={String(initial?.batch || '')} />
        <Input label="Blood group" name="bloodGroup" defaultValue={String(initial?.bloodGroup || '')} />
        <Input label="Admission date" name="admissionDate" type="date" defaultValue={initial?.admissionDate ? String(initial.admissionDate).slice(0, 10) : ''} />
        <Input label="Guardian name" name="guardianName" defaultValue={String(guardian.name || '')} />
        <Input label="Guardian phone" name="guardianPhone" type="tel" defaultValue={String(guardian.phone || '')} />
        <Input label="Guardian email" name="guardianEmail" type="email" defaultValue={String(guardian.email || '')} />
        <Input label="Guardian relation" name="guardianRelation" defaultValue={String(guardian.relation || '')} />
        <Input label="Emergency contact" name="emergencyName" defaultValue={String((initial?.emergencyContact as RecordItem)?.name || '')} />
        <Input label="Emergency phone" name="emergencyPhone" type="tel" defaultValue={String((initial?.emergencyContact as RecordItem)?.phone || '')} />
        <div className="form-actions span-2">
          <Button type="button" className="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy}>{busy ? 'Saving…' : 'Save student'}</Button>
        </div>
      </form>
    </Modal>
  );
}
