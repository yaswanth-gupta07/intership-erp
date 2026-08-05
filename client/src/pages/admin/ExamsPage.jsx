import { CrudPage } from "@/pages/CrudPage";

function ExamsPage() {
  return (
    <CrudPage
      title="Exams"
      endpoint="/exams"
      description="Create exams. Faculty enter marks; publish so students can see results."
      columns={["name", "subject", "date", "maxMarks", "status"]}
      fields={[
        { key: "name", label: "Exam name" },
        { key: "subject", label: "Subject", optionsEndpoint: "/subjects" },
        { key: "date", label: "Date", type: "date", required: false },
        { key: "maxMarks", label: "Max marks", type: "number" },
        { key: "passingMarks", label: "Passing marks", type: "number", required: false },
        {
          key: "type",
          label: "Type",
          type: "select",
          required: false,
          options: [
            { value: "quiz", label: "Quiz" },
            { value: "midterm", label: "Midterm" },
            { value: "final", label: "Final" },
            { value: "practical", label: "Practical" },
            { value: "assignment", label: "Assignment" },
          ],
        },
      ]}
    />
  );
}

export { ExamsPage as default };
