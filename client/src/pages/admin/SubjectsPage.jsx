import { CrudPage } from "@/pages/CrudPage";

function SubjectsPage() {
  return (
    <CrudPage
      title="Subjects"
      endpoint="/subjects"
      columns={["name", "code", "course", "department", "credits", "type"]}
      fields={[
        { key: "name", label: "Name" },
        { key: "code", label: "Subject code" },
        { key: "course", label: "Course", optionsEndpoint: "/courses" },
        { key: "department", label: "Department", optionsEndpoint: "/departments", required: false },
        { key: "credits", label: "Credits", type: "number", required: false },
        {
          key: "type",
          label: "Type",
          type: "select",
          required: false,
          options: [
            { value: "theory", label: "Theory" },
            { value: "practical", label: "Practical" },
            { value: "elective", label: "Elective" },
          ],
        },
      ]}
    />
  );
}

export { SubjectsPage as default };
