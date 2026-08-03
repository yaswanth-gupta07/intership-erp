import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, getErrorMessage, getList } from '@/lib/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type StudentRow = {
  _id: string;
  studentId?: string;
  rollNumber?: string;
  user?: { name?: string };
};

type Subject = { _id: string; name: string; code?: string };

const statuses = ['present', 'absent', 'late', 'excused'] as const;

export default function FacultyAttendancePage() {
  const q = useQueryClient();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [subject, setSubject] = useState('');
  const [marks, setMarks] = useState<Record<string, string>>({});

  const students = useQuery({
    queryKey: ['attendance-students'],
    queryFn: () => getList<StudentRow>('/students', { limit: 200, status: 'active' }),
  });
  const subjects = useQuery({
    queryKey: ['attendance-subjects'],
    queryFn: () => getList<Subject>('/subjects', { limit: 200 }),
  });

  const rows = useMemo(() => students.data?.items || [], [students.data?.items]);

  const save = useMutation({
    mutationFn: async () => {
      if (!subject) throw new Error('Select a subject');
      const records = rows.map((s) => ({
        student: s._id,
        subject,
        date,
        status: marks[s._id] || 'present',
      }));
      return api.post('/attendance/mark', { records });
    },
    onSuccess: () => {
      toast.success('Attendance saved');
      q.invalidateQueries({ queryKey: ['list', '/attendance'] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="page">
      <PageHeader
        title="Mark attendance"
        description="Select subject and date, then mark each student. Saved to MongoDB instantly."
        action={
          <Button disabled={save.isPending || !rows.length} onClick={() => save.mutate()}>
            {save.isPending ? 'Saving…' : 'Save attendance'}
          </Button>
        }
      />

      <div className="table-card" style={{ marginBottom: '1rem' }}>
        <div className="form-grid two">
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <label className="field">
            <span>Subject</span>
            <select value={subject} onChange={(e) => setSubject(e.target.value)} required>
              <option value="">Select subject</option>
              {(subjects.data?.items || []).map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} {s.code ? `(${s.code})` : ''}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="table-card">
        {students.isLoading ? (
          <div className="skeleton table-skeleton" />
        ) : !rows.length ? (
          <p className="muted">No active students found. Ask an admin to admit students first.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>ID</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s._id}>
                    <td>{s.user?.name || '—'}</td>
                    <td>{s.studentId || s.rollNumber || '—'}</td>
                    <td>
                      <div className="header-actions">
                        {statuses.map((status) => (
                          <button
                            key={status}
                            type="button"
                            className={`btn secondary ${marks[s._id] === status || (!marks[s._id] && status === 'present') ? 'active-status' : ''}`}
                            onClick={() => setMarks((m) => ({ ...m, [s._id]: status }))}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
