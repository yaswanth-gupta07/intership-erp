import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Card } from "@/components/ui/Card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
function DashboardPage() {
  const q = useQuery({ queryKey: ["dashboard"], queryFn: () => api.get("/dashboard").then(unwrap) });
  const data = q.data || {};
  const stats = Object.entries(data).filter(([, v]) => typeof v === "number");
  const series = Object.values(data).find((v) => Array.isArray(v) && v.every((x) => typeof x === "object" && x !== null && Object.values(x).some((y) => typeof y === "number")));
  const numeric = series?.map((x) => ({ name: String(x.name || x.label || x.month || ""), value: Number(Object.values(x).find((v) => typeof v === "number") || 0) }));
  return <div className="page"><PageHeader title="Overview" description="Live performance across your institution." /><div className="stat-grid">{q.isLoading ? [1, 2, 3, 4].map((x) => <Skeleton key={x} className="stat-skeleton" />) : stats.map(([k, v]) => <StatCard key={k} label={k} value={v} />)}</div>{numeric?.length ? <Card className="chart-card"><h2>Institution trend</h2><ResponsiveContainer width="100%" height={280}><BarChart data={numeric}><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" fill="#0f9488" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></Card> : <Card><h2>Institution activity</h2><p className="muted">Your dashboard will show trends when the API provides a numeric series.</p></Card>}</div>;
}
export {
  DashboardPage as default
};
