import { CrudPage } from "@/pages/CrudPage";
function HostelPage() {
  return <CrudPage title="Hostel blocks" endpoint="/hostel/blocks" fields={[{ "key": "name", "label": "Name" }, { "key": "capacity", "label": "Capacity", "type": "number" }]} />;
}
export {
  HostelPage as default
};
