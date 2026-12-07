
export function ToastStack({ toasts }) {
  return (
    <div role="status" aria-live="polite" className="toast-stack">
      {toasts.map(toast => (
        <div key={toast.id} className={'gcard' + (toast.type === 'error' ? ' toast-error' : '')}>
          <span aria-hidden="true">{toast.type === 'error' ? '!' : '✓'}</span>{toast.msg}
        </div>
      ))}
    </div>
  );
}
