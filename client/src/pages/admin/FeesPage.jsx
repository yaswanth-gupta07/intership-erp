import { CrudPage } from "@/pages/CrudPage";
function FeesPage() {
  return <CrudPage title="Fee structures" endpoint="/fees/structures" fields={[{ "key": "name", "label": "Name" }, { "key": "amount", "label": "Amount", "type": "number" }, { "key": "dueDate", "label": "Due date", "type": "date" }]} />;
}
export {
  FeesPage as default
};
