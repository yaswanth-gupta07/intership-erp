import { CrudPage } from "@/pages/CrudPage";
function StudentTimetablePage() {
  return <CrudPage title="Timetable" endpoint="/timetable" fields={[]} />;
}
export {
  StudentTimetablePage as default
};
