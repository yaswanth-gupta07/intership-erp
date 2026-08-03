import { CrudPage } from "@/pages/CrudPage";
function AttendanceAdminPage() {
  return <CrudPage title="Attendance" endpoint="/attendance" fields={[{ "key": "student", "label": "Student ID" }, { "key": "date", "label": "Date", "type": "date" }, { "key": "status", "label": "Status", "type": "select", "options": [{ "value": "present", "label": "Present" }, { "value": "absent", "label": "Absent" }, { "value": "late", "label": "Late" }] }]} />;
}
export {
  AttendanceAdminPage as default
};
