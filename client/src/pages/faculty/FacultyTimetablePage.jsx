import { CrudPage } from "@/pages/CrudPage";

function FacultyTimetablePage() {
  return (
    <CrudPage
      title="Timetable"
      endpoint="/timetable"
      readOnly
      description="Class schedules are managed by admin. View the published timetable here."
      columns={["classSection", "status", "updatedAt"]}
    />
  );
}

export { FacultyTimetablePage as default };
