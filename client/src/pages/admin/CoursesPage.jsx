import { CrudPage } from "@/pages/CrudPage";

function CoursesPage() {
  return (
    <CrudPage
      title="Courses"
      endpoint="/courses"
      columns={["name", "code", "department", "credits", "status"]}
      fields={[
        { key: "name", label: "Name" },
        { key: "code", label: "Course code" },
        { key: "department", label: "Department", optionsEndpoint: "/departments" },
        { key: "credits", label: "Credits", type: "number", required: false },
        { key: "description", label: "Description", type: "textarea", required: false },
      ]}
    />
  );
}

export { CoursesPage as default };
