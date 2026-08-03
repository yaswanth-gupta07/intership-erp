import { Card } from "./Card";
function StatCard({ label, value }) {
  return <Card className="stat-card"><span>{label.replace(/([A-Z])/g, " $1")}</span><strong>{value}</strong></Card>;
}
export {
  StatCard
};
