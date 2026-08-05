import { CrudPage } from "@/pages/CrudPage";

function TimetablePage() {
  return (
    <CrudPage
      title="Timetable"
      endpoint="/timetable"
      description="Publish class schedules. Faculty and students can view these."
      columns={["classSection", "status", "updatedAt"]}
      fields={[
        { key: "classSection", label: "Class section", optionsEndpoint: "/academic/class-sections" },
        { key: "academicYear", label: "Academic year", optionsEndpoint: "/academic/years" },
        {
          key: "status",
          label: "Status",
          type: "select",
          required: false,
          options: [
            { value: "active", label: "Active" },
            { value: "draft", label: "Draft" },
          ],
        },
      ]}
    />
  );
}

export { TimetablePage as default };
