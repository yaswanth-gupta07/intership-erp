import { CrudPage } from "@/pages/CrudPage";
function DepartmentsPage() {
  return <CrudPage title="Departments" endpoint="/departments" fields={[{ "key": "name", "label": "Name" }, { "key": "code", "label": "Code" }]} />;
}
export {
  DepartmentsPage as default
};
