import { CrudPage } from "@/pages/CrudPage";

function StudentGradesPage() {
  return (
    <CrudPage
      title="Exam results"
      endpoint="/exams/results"
      readOnly
      description="Published results entered by faculty. You can view your grades only."
      columns={["exam", "subject", "marks", "grade", "gradePoint", "published"]}
    />
  );
}

export { StudentGradesPage as default };
