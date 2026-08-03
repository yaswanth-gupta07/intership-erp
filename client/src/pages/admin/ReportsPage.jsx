import { CrudPage } from "@/pages/CrudPage";
function ReportsPage() {
  return <CrudPage title="Reports" endpoint="/reports/attendance" fields={[{ "key": "studentId", "label": "Student ID" }]} />;
}
export {
  ReportsPage as default
};
