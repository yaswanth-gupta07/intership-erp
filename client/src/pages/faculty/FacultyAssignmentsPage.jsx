import { CrudPage } from "@/pages/CrudPage";

function FacultyAssignmentsPage() {
  return (
    <CrudPage
      title="Assignments"
      endpoint="/assignments"
      description="Create and manage assignments for your subjects. Students can view these."
      columns={["title", "subject", "dueDate", "maxMarks", "status"]}
      fields={[
        { key: "title", label: "Title" },
        { key: "subject", label: "Subject", optionsEndpoint: "/subjects" },
        { key: "dueDate", label: "Due date", type: "date" },
        { key: "maxMarks", label: "Max marks", type: "number", required: false },
        { key: "description", label: "Description", type: "textarea", required: false },
      ]}
    />
  );
}

export { FacultyAssignmentsPage as default };
