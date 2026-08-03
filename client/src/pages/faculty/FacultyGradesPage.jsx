import { CrudPage } from "@/pages/CrudPage";
function FacultyGradesPage() {
  return <CrudPage title="Exam results" endpoint="/exams/results" fields={[{ "key": "student", "label": "Student ID" }, { "key": "marks", "label": "Marks", "type": "number" }]} />;
}
export {
  FacultyGradesPage as default
};
