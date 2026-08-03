import { useState } from "react";
import { Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
function GlobalSearch() {
  const [q, setQ] = useState("");
  const data = useQuery({ queryKey: ["search", q], queryFn: () => api.get("/search", { params: { q } }).then(unwrap), enabled: q.length > 1 });
  return <label className="global-search"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search records?" />{q && <div className="search-results">{(data.data || []).slice(0, 6).map((x, i) => <div key={String(x._id || i)}>{String(x.name || x.title || x.email || "Record")}</div>)}</div>}</label>;
}
export {
  GlobalSearch
};
