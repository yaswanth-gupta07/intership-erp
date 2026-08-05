import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";

function StudentIdCardPage() {
  const me = useQuery({
    queryKey: ["student-me"],
    queryFn: async () => unwrap(await api.get("/students/me")),
  });

  const student = me.data;
  const name = student?.user?.name || student?.name || "—";

  return (
    <div className="page">
      <PageHeader title="ID card" description="Your student identity card." />
      {me.isLoading ? (
        <div className="skeleton table-skeleton" />
      ) : !student ? (
        <p className="muted">No student profile linked to this account. Contact admin.</p>
      ) : (
        <section className="id-card">
          <b>Edu Manage Pro</b>
          <h2>{name}</h2>
          <p>{student.studentId || ""}</p>
          <p>{student.rollNumber || ""}</p>
          <p>{student.course?.name || student.department?.name || ""}</p>
          <Button onClick={() => print()}>Print card</Button>
        </section>
      )}
    </div>
  );
}

export { StudentIdCardPage as default };
