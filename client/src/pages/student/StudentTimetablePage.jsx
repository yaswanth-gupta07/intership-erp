import { CrudPage } from "@/pages/CrudPage";

function StudentTimetablePage() {
  return (
    <CrudPage
      title="Timetable"
      endpoint="/timetable"
      readOnly
      description="Your class schedule published by the institution. View only."
      columns={["classSection", "status", "updatedAt"]}
    />
  );
}

export { StudentTimetablePage as default };
