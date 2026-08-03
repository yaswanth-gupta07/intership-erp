import { CrudPage } from "@/pages/CrudPage";
function EventsPage() {
  return <CrudPage title="Events" endpoint="/events" fields={[{ "key": "title", "label": "Title" }, { "key": "date", "label": "Date", "type": "date" }, { "key": "description", "label": "Description", "type": "textarea" }]} />;
}
export {
  EventsPage as default
};
