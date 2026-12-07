import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const focusable = 'input:not(:disabled), button:not(:disabled), select:not(:disabled), textarea:not(:disabled), [href], summary, [tabindex="0"]';

export function useDialogFocus(dialogRef, onClose) {
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    const previous = document.activeElement;
    (dialog.querySelector('input:not(:disabled)') || dialog.querySelector(focusable))?.focus();
    const onKey = event => {
      const dialogs = [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')];
      if (dialogs.at(-1) !== dialog) return;
      if (event.key === 'Escape') close.current();
      if (event.key !== 'Tab') return;
      const elements = [...dialog.querySelectorAll(focusable)].filter(element => element.getClientRects().length);
      const first = elements[0];
      const last = elements.at(-1);
      if (!dialog.contains(document.activeElement) || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [dialogRef]);
}

export function Modal({ title, onClose, children, wide = false, side = false }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef, onClose);

  return createPortal(
    <div className={'modal-scrim' + (side ? ' modal-side-scrim' : '')} onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className={'modal' + (wide ? ' modal-wide' : '') + (side ? ' modal-side' : '')} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={dialogRef}>
        <div className="modal-heading"><h2 id={titleId}>{title}</h2><button className="bico" onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', danger = false, busy = false, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{message}</p>
      <div className="modal-actions">
        <button className="btn-g btn-sm" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className={danger ? 'btn-danger' : 'btn-p'} onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
