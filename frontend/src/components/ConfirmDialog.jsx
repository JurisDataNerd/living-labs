export default function ConfirmDialog({ open, title, message, confirmLabel = 'Hapus', onConfirm, onCancel, loading }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel" style={{ maxWidth: '420px' }}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
        </div>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.925rem' }}>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Batal
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
