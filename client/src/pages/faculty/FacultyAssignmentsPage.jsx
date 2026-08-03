import { CrudPage } from "@/pages/CrudPage";
function FacultyAssignmentsPage() {
  return <CrudPage title="Assignments" endpoint="/assignments" fields={[{ "key": "title", "label": "Title" }, { "key": "description", "label": "Description", "type": "textarea" }]} />;
}
export {
  FacultyAssignmentsPage as default
};
