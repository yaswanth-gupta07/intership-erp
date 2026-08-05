import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, getErrorMessage, getList } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function FacultyGradesPage() {
  const q = useQueryClient();
  const [examId, setExamId] = useState("");
  const [marks, setMarks] = useState({});

  const exams = useQuery({
    queryKey: ["opts", "exams"],
    queryFn: () => getList("/exams", { limit: 100 }),
  });
  const students = useQuery({
    queryKey: ["grades-students"],
    queryFn: () => getList("/students", { limit: 200, status: "active" }),
  });

  const rows = useMemo(() => students.data?.items || [], [students.data?.items]);
  const selectedExam = (exams.data?.items || []).find((e) => e._id === examId);

  const save = useMutation({
    mutationFn: async () => {
      if (!examId) throw new Error("Select an exam");
      const entries = rows
        .map((s) => ({ student: s._id, exam: examId, marks: Number(marks[s._id]) }))
        .filter((r) => Number.isFinite(r.marks));
      if (!entries.length) throw new Error("Enter marks for at least one student");
      await Promise.all(entries.map((body) => api.post("/exams/marks", body)));
    },
    onSuccess: () => {
      toast.success("Marks saved");
      q.invalidateQueries({ queryKey: ["list", "/exams/results"] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const publish = useMutation({
    mutationFn: () => api.post(`/exams/${examId}/publish`),
    onSuccess: () => toast.success("Results published for students"),
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="page">
      <PageHeader
        title="Enter marks"
        description="Faculty enters marks. Students only see results after you publish."
        action={
          <div className="header-actions">
            <Button className="secondary" disabled={!examId || publish.isPending} onClick={() => publish.mutate()}>
              {publish.isPending ? "Publishing…" : "Publish results"}
            </Button>
            <Button disabled={save.isPending || !rows.length} onClick={() => save.mutate()}>
              {save.isPending ? "Saving…" : "Save marks"}
            </Button>
          </div>
        }
      />
      <div className="table-card" style={{ marginBottom: "1rem" }}>
        <div className="form-grid two">
          <label className="field">
            <span>Exam</span>
            <select value={examId} onChange={(e) => setExamId(e.target.value)} required>
              <option value="">Select exam</option>
              {(exams.data?.items || []).map((e) => (
                <option key={e._id} value={e._id}>
                  {e.name}
                  {e.subject?.name ? ` · ${e.subject.name}` : ""}
                  {e.maxMarks != null ? ` (max ${e.maxMarks})` : ""}
                </option>
              ))}
            </select>
          </label>
          {selectedExam ? (
            <p className="muted" style={{ alignSelf: "end" }}>
              Max marks: {selectedExam.maxMarks ?? "—"} · Status: {selectedExam.status || "draft"}
            </p>
          ) : null}
        </div>
      </div>
      <div className="table-card">
        {students.isLoading ? (
          <div className="skeleton table-skeleton" />
        ) : !rows.length ? (
          <p className="muted">No active students found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>ID</th>
                  <th>Marks</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s._id}>
                    <td>{s.user?.name || "—"}</td>
                    <td>{s.studentId || s.rollNumber || "—"}</td>
                    <td>
                      <Input
                        type="number"
                        min="0"
                        value={marks[s._id] ?? ""}
                        onChange={(e) => setMarks((m) => ({ ...m, [s._id]: e.target.value }))}
                        placeholder="Marks"
                      />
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

export { FacultyGradesPage as default };
