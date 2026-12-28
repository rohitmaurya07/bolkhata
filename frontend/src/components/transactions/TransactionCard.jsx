import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2, Mic } from 'lucide-react';
import CategoryIcon from '../common/CategoryIcon.jsx';
import AmountDisplay from '../common/AmountDisplay.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import { deleteTransaction } from '../../store/transactionSlice.js';
import { showUndoToast } from '../../store/uiSlice.js';
import { getTranslation } from '../../utils/i18n.js';

export default function TransactionCard({ transaction, onEdit }) {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isExpense = transaction.type === 'expense';

  const handleConfirmDelete = () => {
    setConfirmOpen(false);
    dispatch(deleteTransaction(transaction._id || transaction.offlineId));
    dispatch(
      showUndoToast({
        item: transaction,
        message: `${getTranslation(language, 'deletedSuccess')} (₹${transaction.amount})`,
      })
    );
  };

  const formatDateTime = () => {
    if (!transaction.date) return { dateStr: '', timeStr: '' };
    const d = new Date(transaction.date);
    const today = new Date();
    const isToday = d.toDateString() === today.toDateString();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = d.toDateString() === yesterday.toDateString();

    let dateStr = '';
    if (isToday) {
      dateStr = getTranslation(language, 'today');
    } else if (isYesterday) {
      dateStr = getTranslation(language, 'yesterday');
    } else {
      dateStr = d.toLocaleDateString(
        language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
        { day: 'numeric', month: 'short', year: d.getFullYear() !== today.getFullYear() ? 'numeric' : undefined }
      );
    }

    const timeStr = d.toLocaleTimeString(
      language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
      { hour: '2-digit', minute: '2-digit', hour12: true }
    );

    return { dateStr, timeStr };
  };

  const { dateStr, timeStr } = formatDateTime();
  const categoryLabel =
    transaction.categoryName || getTranslation(language, 'categories', transaction.category || 'other');

  return (
    <>
      <div className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-surface-card border border-surface-border shadow-card hover:border-surface-strong transition-colors">
        <button
          type="button"
          onClick={() => onEdit && onEdit(transaction)}
          disabled={!onEdit}
          className={`flex-1 flex items-center gap-3 min-w-0 text-left rounded-xl ${
            onEdit ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          <CategoryIcon category={transaction.category} size="md" />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-ink-primary text-base leading-snug truncate">
                {categoryLabel}
              </h4>
              {transaction.source === 'voice' && (
                <span
                  title="Voice"
                  aria-label="Voice"
                  className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-primary-50 border border-primary-200 text-primary-600 shrink-0"
                >
                  <Mic size={13} aria-hidden="true" />
                </span>
              )}
              {transaction.isOffline && (
                <span className="px-2 py-0.5 rounded-md text-xs bg-warning-50 border border-warning-200 text-warning-800 font-bold shrink-0">
                  Offline
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 mt-1 text-xs text-ink-secondary font-medium flex-wrap">
              <span>{dateStr}</span>
              {timeStr && (
                <>
                  <span aria-hidden="true">•</span>
                  <span>{timeStr}</span>
                </>
              )}
              <span className="px-2 py-0.5 rounded-md bg-surface-subtle border border-surface-border font-bold text-ink-primary">
                {getTranslation(language, transaction.paymentMethod || 'cash')}
              </span>
              {transaction.description && (
                <span className="truncate max-w-[140px] text-ink-secondary">{transaction.description}</span>
              )}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <AmountDisplay
            amount={transaction.amount}
            type={isExpense ? 'expense' : 'income'}
            size="md"
            showSign={true}
          />

          <button
            onClick={() => setConfirmOpen(true)}
            type="button"
            aria-label={`${getTranslation(language, 'delete')} ${categoryLabel}`}
            className="min-w-[48px] min-h-[48px] rounded-2xl text-ink-muted hover:text-danger-700 hover:bg-danger-50 border border-transparent hover:border-danger-200 flex items-center justify-center transition-colors"
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title={getTranslation(language, 'confirmDeleteTitle')}
        description={`${categoryLabel} — ₹${Number(transaction.amount || 0).toLocaleString('en-IN')}. ${getTranslation(language, 'confirmDeleteDesc')}`}
        confirmLabel={getTranslation(language, 'delete')}
        cancelLabel={getTranslation(language, 'cancel')}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
