import { CrudPage } from "@/pages/CrudPage";
function AssignmentsPage() {
  return <CrudPage title="Assignments" endpoint="/assignments" fields={[{ "key": "title", "label": "Title" }, { "key": "dueDate", "label": "Due date", "type": "date" }, { "key": "description", "label": "Description", "type": "textarea" }]} />;
}
export {
  AssignmentsPage as default
};
