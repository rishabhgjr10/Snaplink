import { Modal } from '../Modal';
import { Shortener } from '../Shortener';
import { BackendStatusBanner } from '../BackendStatus';

export function CreateLinkPanel({ toast, onCreated, onClose }) {
  return (
    <Modal title="New short link" onClose={onClose} wide>
      <BackendStatusBanner />
      <Shortener toast={toast} onCreated={onCreated} inDashboard />
    </Modal>
  );
}
