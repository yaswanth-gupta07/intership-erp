import { CrudPage } from "@/pages/CrudPage";
function StudentFeesPage() {
  return <CrudPage title="Fee payments" endpoint="/fees/payments" fields={[]} />;
}
export {
  StudentFeesPage as default
};
