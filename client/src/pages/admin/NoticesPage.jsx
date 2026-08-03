import { CrudPage } from "@/pages/CrudPage";
function NoticesPage() {
  return <CrudPage title="Notices" endpoint="/notices" fields={[{ "key": "title", "label": "Title" }, { "key": "audience", "label": "Audience", "type": "select", "options": [{ "value": "all", "label": "All" }, { "value": "students", "label": "Students" }, { "value": "faculty", "label": "Faculty" }] }, { "key": "priority", "label": "Priority", "type": "select", "options": [{ "value": "normal", "label": "Normal" }, { "value": "high", "label": "High" }] }, { "key": "content", "label": "Content", "type": "textarea" }]} />;
}
export {
  NoticesPage as default
};
