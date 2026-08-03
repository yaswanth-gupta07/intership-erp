import { Modal } from "./Modal";
import { Button } from "./Button";
function ConfirmDialog({ open, onClose, onConfirm, title = "Confirm deletion" }) {
  return open ? <Modal title={title} onClose={onClose}><p>This action cannot be undone.</p><div className="form-actions"><Button onClick={onClose}>Cancel</Button><Button className="danger-btn" onClick={onConfirm}>Delete</Button></div></Modal> : null;
}
export {
  ConfirmDialog
};
