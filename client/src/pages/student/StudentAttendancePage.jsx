import { CrudPage } from "@/pages/CrudPage";

function StudentAttendancePage() {
  return (
    <CrudPage
      title="Attendance"
      endpoint="/attendance"
      readOnly
      description="Attendance marked by your teachers. You can view your records only."
      columns={["date", "subject", "status"]}
    />
  );
}

export { StudentAttendancePage as default };
