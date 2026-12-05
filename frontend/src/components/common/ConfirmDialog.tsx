import type { ReactNode } from 'react';
import Modal from './Modal';
import { Spinner } from './Spinner';

interface Props {
  open: boolean;
  title: string;
  confirmLabel: string;
  busy?: boolean;
  disabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

export default function ConfirmDialog({ open, title, confirmLabel, busy, disabled, onConfirm, onClose, children }: Props) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="text-sm text-ink-soft">{children}</div>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-outline" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm} disabled={busy || disabled}>
          {busy && <Spinner className="h-4 w-4" />} {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
