import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getList } from "@/lib/api";
import { EmptyState } from "@/components/ui/EmptyState";
function NotificationsPage() {
  const q = useQuery({ queryKey: ["notifications"], queryFn: () => getList("/notifications") });
  const c = useQueryClient();
  const read = (id) => api.patch("/notifications/" + id, { read: true }).then(() => c.invalidateQueries({ queryKey: ["notifications"] }));
  return <div className="page"><h1>Notifications</h1><section className="card">{!q.data?.items.length ? <EmptyState /> : q.data.items.map((x) => <button className="notification" onClick={() => read(String(x._id || x.id))} key={String(x._id || x.id)}><strong>{String(x.title || "Notification")}</strong><span>{String(x.message || x.content || "")}</span></button>)}</section></div>;
}
export {
  NotificationsPage as default
};
