import { CrudPage } from "@/pages/CrudPage";

function StudentFeesPage() {
  return (
    <CrudPage
      title="Fee payments"
      endpoint="/fees/payments"
      readOnly
      description="Your fee payment history recorded by the accounts office. View only."
      columns={["amount", "method", "status", "paidAt", "receiptNumber"]}
    />
  );
}

export { StudentFeesPage as default };
