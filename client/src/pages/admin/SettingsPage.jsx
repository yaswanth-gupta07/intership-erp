import { CrudPage } from "@/pages/CrudPage";
function SettingsPage() {
  return <CrudPage title="Settings" endpoint="/settings" fields={[{ "key": "name", "label": "Setting name" }, { "key": "value", "label": "Value", "type": "textarea" }]} />;
}
export {
  SettingsPage as default
};
