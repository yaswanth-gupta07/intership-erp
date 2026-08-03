import { CrudPage } from "@/pages/CrudPage";
function StudentGradesPage() {
  return <CrudPage title="Exam results" endpoint="/exams/results" fields={[]} />;
}
export {
  StudentGradesPage as default
};
