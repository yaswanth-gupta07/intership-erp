import { CrudPage } from "@/pages/CrudPage";

function StudentAssignmentsPage() {
  return (
    <CrudPage
      title="Assignments"
      endpoint="/assignments"
      readOnly
      description="Assignments posted by faculty. View details and due dates here."
      columns={["title", "subject", "dueDate", "maxMarks", "status"]}
    />
  );
}

export { StudentAssignmentsPage as default };
