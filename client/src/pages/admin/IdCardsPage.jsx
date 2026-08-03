import { useState } from "react";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
function IdCardsPage() {
  const [id, setId] = useState("");
  const { data } = usePaginatedQuery("/students");
  const student = data?.items.find((x) => String(x._id || x.id) === id);
  return <div className="page"><h1>Student ID cards</h1><label className="field"><span>Student</span><select value={id} onChange={(e) => setId(e.target.value)}><option value="">Choose a student</option>{data?.items.map((x) => <option value={String(x._id || x.id)} key={String(x._id || x.id)}>{String(x.name)}</option>)}</select></label>{student && <section className="id-card"><b>Edu Manage Pro</b><h2>{String(student.name)}</h2><p>{String(student.rollNumber || "")}</p><button className="btn" onClick={() => print()}>Print card</button></section>}</div>;
}
export {
  IdCardsPage as default
};
