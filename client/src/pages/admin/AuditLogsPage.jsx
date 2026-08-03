import { CrudPage } from "@/pages/CrudPage";
function AuditLogsPage() {
  return <CrudPage title="Audit logs" endpoint="/reports/audit" fields={[]} />;
}
export {
  AuditLogsPage as default
};
