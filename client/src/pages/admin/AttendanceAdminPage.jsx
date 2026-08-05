import { CrudPage } from "@/pages/CrudPage";

function AttendanceAdminPage() {
  return (
    <CrudPage
      title="Attendance"
      endpoint="/attendance"
      description="Review and correct attendance. Faculty mark daily attendance from their portal."
      columns={["date", "student", "subject", "status"]}
      fields={[
        { key: "student", label: "Student", optionsEndpoint: "/students" },
        { key: "subject", label: "Subject", optionsEndpoint: "/subjects" },
        { key: "date", label: "Date", type: "date" },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: [
            { value: "present", label: "Present" },
            { value: "absent", label: "Absent" },
            { value: "late", label: "Late" },
            { value: "excused", label: "Excused" },
          ],
        },
      ]}
    />
  );
}

export { AttendanceAdminPage as default };
