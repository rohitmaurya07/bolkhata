import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RotateCcw, X } from 'lucide-react';
import { undoDeleteTransaction } from '../../store/transactionSlice.js';
import { hideUndoToast } from '../../store/uiSlice.js';
import { getTranslation } from '../../utils/i18n.js';

export default function UndoToast() {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { isVisible, item, message } = useSelector((state) => state.ui.undoToast);

  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(() => {
      dispatch(hideUndoToast());
    }, 6000);
    return () => clearTimeout(timer);
  }, [isVisible, dispatch]);

  if (!isVisible || !item) return null;

  const handleUndo = () => {
    dispatch(undoDeleteTransaction(item));
    dispatch(hideUndoToast());
  };

  return (
    <div
      className="fixed bottom-24 left-4 right-4 z-50 max-w-lg mx-auto"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-ink-primary text-white shadow-elevated border border-surface-strong">
        <span className="text-sm font-semibold line-clamp-1 pl-1">
          {message || getTranslation(language, 'deletedSuccess')}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleUndo}
            type="button"
            className="min-h-[48px] flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition-colors"
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>{getTranslation(language, 'undo')}</span>
          </button>
          <button
            onClick={() => dispatch(hideUndoToast())}
            type="button"
            aria-label={getTranslation(language, 'cancel')}
            className="min-w-[48px] min-h-[48px] rounded-xl text-surface-border hover:text-white flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
