function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  loading = false,
}) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="ma-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ma-modal-title"
    >
      <div className="ma-modal">
        <h3 id="ma-modal-title">{title}</h3>
        <p>{message}</p>
        <div className="ma-modal-actions">
          <button
            type="button"
            className="ma-btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="ma-btn-danger"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
