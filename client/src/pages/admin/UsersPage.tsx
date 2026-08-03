import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/lib/api';
import { useAuth } from '@/providers';
import { usePaginatedQuery } from '@/hooks/usePaginatedQuery';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type RecordItem } from '@/components/table/DataTable';

export default function UsersPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const q = useQueryClient();
  const [edit, setEdit] = useState<RecordItem | null | undefined>();
  const [remove, setRemove] = useState<RecordItem | null>(null);
  const list = usePaginatedQuery<RecordItem>('/users');

  const save = useMutation({
    mutationFn: async ({ id, body }: { id?: string; body: Record<string, string> }) =>
      id ? api.patch(`/users/${id}`, body) : api.post('/users', body),
    onSuccess: () => {
      toast.success(edit ? 'User updated' : 'User created with password');
      q.invalidateQueries({ queryKey: ['list', '/users'] });
      setEdit(undefined);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => {
      toast.success('User deleted');
      q.invalidateQueries({ queryKey: ['list', '/users'] });
      setRemove(null);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="page">
      <PageHeader
        title="Users"
        description="Create administrator accounts with login credentials."
        action={
          isSuperAdmin ? (
            <Button onClick={() => setEdit(null)}>
              <Plus size={16} /> Add user
            </Button>
          ) : undefined
        }
      />

      <DataTable
        items={list.data?.items || []}
        loading={list.isLoading}
        columns={['name', 'email', 'role', 'status']}
        onEdit={isSuperAdmin ? setEdit : undefined}
        onDelete={isSuperAdmin ? setRemove : undefined}
      />

      {edit !== undefined && isSuperAdmin && (
        <UserForm
          initial={edit}
          busy={save.isPending}
          onClose={() => setEdit(undefined)}
          onSave={(body) => save.mutate({ id: edit ? String(edit._id || edit.id) : undefined, body })}
        />
      )}

      <ConfirmDialog
        open={!!remove}
        onClose={() => setRemove(null)}
        onConfirm={() => remove && del.mutate(String(remove._id || remove.id))}
      />
    </div>
  );
}

function UserForm({
  initial,
  onClose,
  onSave,
  busy,
}: {
  initial: RecordItem | null;
  onClose: () => void;
  onSave: (body: Record<string, string>) => void;
  busy: boolean;
}) {
  const [error, setError] = useState('');
  const isCreate = !initial;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const role = String(fd.get('role') || 'admin');
    const password = String(fd.get('password') || '');
    const confirmPassword = String(fd.get('confirmPassword') || '');

    if (isCreate) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Password and confirm password do not match.');
        return;
      }
    }

    const body: Record<string, string> = { name, email, role };
    if (isCreate) body.password = password;
    onSave(body);
  };

  return (
    <Modal title={isCreate ? 'Add user' : 'Edit user'} onClose={onClose}>
      <form className="form-grid two" onSubmit={submit}>
        <Input label="Name" name="name" required defaultValue={String(initial?.name || '')} />
        <Input label="Email" name="email" type="email" required defaultValue={String(initial?.email || '')} />
        <label className="field">
          <span>Role</span>
          <select name="role" defaultValue={String(initial?.role || 'admin')} required>
            <option value="admin">Admin</option>
            <option value="faculty">Faculty</option>
            <option value="student">Student</option>
          </select>
        </label>

        {isCreate && (
          <>
            <Input
              label="Create password"
              name="password"
              type="password"
              required
              minLength={8}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
            />
            <Input
              label="Confirm password"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              placeholder="Re-enter password"
              autoComplete="new-password"
            />
          </>
        )}

        {error && <p className="error span-2">{error}</p>}

        <div className="form-actions span-2">
          <Button type="button" className="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy}>{busy ? 'Saving…' : isCreate ? 'Create user' : 'Save changes'}</Button>
        </div>
      </form>
    </Modal>
  );
}
