import { CrudPage } from "@/pages/CrudPage";
function StudentAttendancePage() {
  return <CrudPage title="Attendance" endpoint="/attendance" fields={[]} />;
}
export {
  StudentAttendancePage as default
};
