import { CrudPage } from "@/pages/CrudPage";
function TransportPage() {
  return <CrudPage title="Transport routes" endpoint="/transport/routes" fields={[{ "key": "name", "label": "Name" }, { "key": "stops", "label": "Stops", "type": "textarea" }]} />;
}
export {
  TransportPage as default
};
