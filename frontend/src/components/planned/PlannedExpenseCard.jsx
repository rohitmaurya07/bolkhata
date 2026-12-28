import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Trash2 } from 'lucide-react';
import CategoryIcon from '../common/CategoryIcon.jsx';
import AmountDisplay from '../common/AmountDisplay.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import { markPlannedAsPaid, deletePlannedExpense } from '../../store/plannedSlice.js';
import { getTranslation } from '../../utils/i18n.js';

export default function PlannedExpenseCard({ item }) {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isPaid = item.status === 'paid';
  const dueDate = new Date(item.dueDate);
  const now = new Date();
  const diffTime = dueDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let dueBadgeText = '';
  let badgeColor = 'bg-surface-subtle border-surface-border text-ink-secondary';

  if (isPaid) {
    dueBadgeText = getTranslation(language, 'paid');
    badgeColor = 'bg-success-50 border-success-200 text-success-800';
  } else if (diffDays < 0) {
    dueBadgeText = getTranslation(language, 'overdue');
    badgeColor = 'bg-danger-50 border-danger-200 text-danger-800';
  } else if (diffDays === 0) {
    dueBadgeText = getTranslation(language, 'dueToday');
    badgeColor = 'bg-warning-50 border-warning-200 text-warning-800';
  } else if (diffDays === 1) {
    dueBadgeText = getTranslation(language, 'dueTomorrow');
    badgeColor = 'bg-accent-50 border-accent-200 text-accent-800';
  } else {
    dueBadgeText = `${diffDays} ${getTranslation(language, 'dueInDays')}`;
    badgeColor = 'bg-secondary-50 border-secondary-200 text-secondary-800';
  }

  const handleMarkPaid = () => {
    dispatch(markPlannedAsPaid(item._id));
  };

  const handleConfirmDelete = () => {
    setConfirmOpen(false);
    dispatch(deletePlannedExpense(item._id));
  };

  return (
    <>
      <div
        className={`p-4 rounded-2xl bg-surface-card border shadow-card ${
          isPaid ? 'border-success-200 opacity-85' : 'border-surface-border'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CategoryIcon category={item.category || 'bills'} size="md" />
            <div className="min-w-0">
              <h4 className="font-bold text-ink-primary text-base leading-snug truncate">
                {item.title}
              </h4>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${badgeColor}`}>
                  {dueBadgeText}
                </span>
                <span className="text-xs font-medium text-ink-secondary">
                  {dueDate.toLocaleDateString(
                    language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
                    { day: 'numeric', month: 'short' }
                  )}
                </span>
              </div>
            </div>
          </div>

          <AmountDisplay amount={item.amount} type="neutral" size="md" />
        </div>

        {item.notes && (
          <p className="mt-3 text-sm text-ink-secondary bg-surface-base p-2.5 rounded-xl border border-surface-border">
            {item.notes}
          </p>
        )}

        <div className="mt-3.5 pt-3 border-t border-surface-border flex items-center justify-between gap-2">
          {!isPaid ? (
            <button
              onClick={handleMarkPaid}
              type="button"
              className="min-h-[48px] flex items-center gap-2 px-4 py-2 rounded-2xl bg-success-600 hover:bg-success-700 text-white font-bold text-sm shadow-card active:scale-95 transition-all"
            >
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'markAsPaid')}</span>
            </button>
          ) : (
            <span className="text-sm font-bold text-success-700 flex items-center gap-1.5">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'addedToExpenses')}</span>
            </span>
          )}

          <button
            onClick={() => setConfirmOpen(true)}
            type="button"
            aria-label={`${getTranslation(language, 'delete')} ${item.title}`}
            className="min-w-[48px] min-h-[48px] rounded-2xl text-ink-muted hover:text-danger-700 hover:bg-danger-50 border border-transparent hover:border-danger-200 flex items-center justify-center transition-colors"
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title={getTranslation(language, 'confirmDeleteBillTitle')}
        description={`${item.title} — ₹${Number(item.amount || 0).toLocaleString('en-IN')}. ${getTranslation(language, 'confirmDeleteBillDesc')}`}
        confirmLabel={getTranslation(language, 'delete')}
        cancelLabel={getTranslation(language, 'cancel')}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
