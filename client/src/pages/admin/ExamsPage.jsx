import { CrudPage } from "@/pages/CrudPage";
function ExamsPage() {
  return <CrudPage title="Exams" endpoint="/exams" fields={[{ "key": "name", "label": "Exam name" }, { "key": "date", "label": "Date", "type": "date" }, { "key": "totalMarks", "label": "Total marks", "type": "number" }]} />;
}
export {
  ExamsPage as default
};
