import { useEffect } from "react";
import { X } from "lucide-react";
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const f = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="modal" onMouseDown={(e) => e.stopPropagation()}><header><h2>{title}</h2><button className="icon-btn" onClick={onClose}><X /></button></header>{children}</section></div>;
}
export {
  Modal
};
