import { Inbox } from "lucide-react";
function EmptyState({ title = "No records found", detail = "There is nothing to show yet." }) {
  return <div className="empty"><Inbox size={28} /><strong>{title}</strong><span>{detail}</span></div>;
}
export {
  EmptyState
};
