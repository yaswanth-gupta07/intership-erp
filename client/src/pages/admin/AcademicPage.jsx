import { useState } from "react";
import { CrudPage } from "@/pages/CrudPage";
const tabs = [["Academic years", "/academic/years"], ["Semesters", "/academic/semesters"], ["Class sections", "/academic/class-sections"]];
function AcademicPage() {
  const [tab, setTab] = useState(0);
  const [title, endpoint] = tabs[tab];
  return <div><div className="tabs">{tabs.map(([x], i) => <button className={i === tab ? "active" : ""} onClick={() => setTab(i)} key={x}>{x}</button>)}</div><CrudPage title={title} endpoint={endpoint} fields={[{ key: "name", label: "Name" }, { key: "code", label: "Code" }]} /></div>;
}
export {
  AcademicPage as default
};
