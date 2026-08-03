import { CrudPage } from "@/pages/CrudPage";
function StudentAssignmentsPage() {
  return <CrudPage title="Assignments" endpoint="/assignments" fields={[]} />;
}
export {
  StudentAssignmentsPage as default
};
