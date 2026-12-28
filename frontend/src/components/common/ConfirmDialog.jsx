import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import { getTranslation } from '../../utils/i18n.js';

export default function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  variant = 'danger',
}) {
  const language = useSelector((state) => state.auth.language) || 'hi';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-primary/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-surface-card rounded-3xl p-6 shadow-elevated border border-surface-border space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
                variant === 'danger'
                  ? 'bg-danger-50 border-danger-200 text-danger-600'
                  : 'bg-primary-50 border-primary-200 text-primary-600'
              }`}
            >
              <AlertTriangle size={24} aria-hidden="true" />
            </div>
            <div>
              <h3 id="confirm-dialog-title" className="text-lg font-extrabold text-ink-primary">
                {title}
              </h3>
              {description && (
                <p id="confirm-dialog-desc" className="text-sm text-ink-secondary mt-1 leading-snug">
                  {description}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={cancelLabel || getTranslation(language, 'cancel')}
            className="min-w-[48px] min-h-[48px] rounded-2xl flex items-center justify-center text-ink-secondary hover:bg-surface-subtle border border-surface-border transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[52px] px-4 py-3 rounded-2xl bg-surface-subtle hover:bg-surface-border border border-surface-border text-ink-primary font-bold text-base transition-colors"
          >
            {cancelLabel || getTranslation(language, 'cancel')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[52px] px-4 py-3 rounded-2xl font-bold text-base text-white transition-colors ${
              variant === 'danger'
                ? 'bg-danger-600 hover:bg-danger-700'
                : 'bg-primary-500 hover:bg-primary-600'
            }`}
          >
            {confirmLabel || getTranslation(language, 'delete')}
          </button>
        </div>
      </div>
    </div>
  );
}
