import { CrudPage } from "@/pages/CrudPage";
function SubjectsPage() {
  return <CrudPage title="Subjects" endpoint="/subjects" fields={[{ "key": "name", "label": "Name" }, { "key": "code", "label": "Subject code" }, { "key": "credits", "label": "Credits", "type": "number" }]} />;
}
export {
  SubjectsPage as default
};
