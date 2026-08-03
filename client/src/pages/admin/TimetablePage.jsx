import { CrudPage } from "@/pages/CrudPage";
function TimetablePage() {
  return <CrudPage title="Timetable" endpoint="/timetable" fields={[{ "key": "day", "label": "Day" }, { "key": "startTime", "label": "Start time" }, { "key": "endTime", "label": "End time" }, { "key": "subject", "label": "Subject" }]} />;
}
export {
  TimetablePage as default
};
