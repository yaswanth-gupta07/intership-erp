import { CrudPage } from "@/pages/CrudPage";
function CoursesPage() {
  return <CrudPage title="Courses" endpoint="/courses" fields={[{ "key": "name", "label": "Name" }, { "key": "code", "label": "Course code" }, { "key": "duration", "label": "Duration" }]} />;
}
export {
  CoursesPage as default
};
