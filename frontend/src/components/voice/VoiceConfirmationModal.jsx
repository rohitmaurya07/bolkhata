import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Check, X, RotateCcw, Edit3, AlertTriangle, ArrowDownRight, ArrowUpRight, Volume2, Calendar } from 'lucide-react';
import { closeConfirmationModal, openVoiceModal } from '../../store/uiSlice.js';
import { addTransaction } from '../../store/transactionSlice.js';
import { addPlannedExpense } from '../../store/plannedSlice.js';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js';
import CategoryIcon from '../common/CategoryIcon.jsx';
import AmountDisplay from '../common/AmountDisplay.jsx';
import BigButton from '../common/BigButton.jsx';
import { getTranslation } from '../../utils/i18n.js';
import confetti from 'canvas-confetti';

const EXPENSE_CATEGORIES = [
  'groceries',
  'travel',
  'food',
  'bills',
  'health',
  'shopping',
  'other',
];

export default function VoiceConfirmationModal() {
  const dispatch = useDispatch();
  const { confirmationModal } = useSelector((state) => state.ui);
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { speak } = useSpeechSynthesis();

  const { isOpen, parsedData, rawVoiceText, confirmationPrompt, isAmbiguous } = confirmationModal;

  const [editableData, setEditableData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [categoryError, setCategoryError] = useState(false);

  useEffect(() => {
    if (parsedData) {
      const needsCategoryChoice =
        parsedData.type === 'expense' && (isAmbiguous || !parsedData.category);
      setEditableData({
        ...parsedData,
        category: needsCategoryChoice ? '' : parsedData.category,
      });
      setIsEditing(isAmbiguous);
      setCategoryError(false);
    }
  }, [parsedData, isAmbiguous]);

  const handleReplaySpoken = () => {
    let spokenText = '';
    if (language === 'hi') {
      spokenText = `आपने कहा: "${rawVoiceText || ''}"। ${confirmationPrompt || ''}`;
    } else if (language === 'pa') {
      spokenText = `ਤੁਸੀਂ ਕਿਹਾ: "${rawVoiceText || ''}"। ${confirmationPrompt || ''}`;
    } else {
      spokenText = `You said: "${rawVoiceText || ''}". ${confirmationPrompt || ''}`;
    }
    speak(spokenText, language);
  };

  if (!isOpen || !editableData) return null;

  const handleConfirmSave = async () => {
    if (editableData.type === 'expense' && !editableData.category) {
      setCategoryError(true);
      speak(getTranslation(language, 'pleaseSelectCategory'), language);
      return;
    }

    if (editableData.source === 'planned' || editableData.action === 'planned_expense') {
      const dueDate = editableData.date ? new Date(editableData.date) : new Date();
      await dispatch(
        addPlannedExpense({
          title: editableData.description || getTranslation(language, 'planned'),
          amount: Number(editableData.amount),
          category: editableData.category || 'bills',
          dueDate: dueDate.toISOString(),
          paymentMethod: editableData.paymentMethod || 'cash',
        })
      );
    } else {
      await dispatch(
        addTransaction({
          type: editableData.type || 'expense',
          amount: Number(editableData.amount),
          category: editableData.category || 'other',
          categoryName: editableData.categoryName || getTranslation(language, 'categories', editableData.category || 'other'),
          categoryIcon: editableData.categoryIcon || 'Wallet',
          description: editableData.description || '',
          date: editableData.date ? new Date(editableData.date).toISOString() : new Date().toISOString(),
          paymentMethod: editableData.paymentMethod || 'cash',
          source: 'voice',
          rawVoiceText,
        })
      );
    }

    try {
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { y: 0.8 },
      });
    } catch (_) {}

    dispatch(closeConfirmationModal());
  };

  const handleTryAgain = () => {
    dispatch(closeConfirmationModal());
    dispatch(openVoiceModal());
  };

  const toDateInputValue = (d) => {
    if (!d) return new Date().toISOString().split('T')[0];
    const dateObj = new Date(d);
    if (isNaN(dateObj.getTime())) return new Date().toISOString().split('T')[0];
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleSetQuickDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    setEditableData({ ...editableData, date: d.toISOString() });
  };

  const formatDisplayDate = (d) => {
    if (!d) return getTranslation(language, 'today');
    const dateObj = new Date(d);
    if (isNaN(dateObj.getTime())) return '';
    const today = new Date();
    const isToday = dateObj.toDateString() === today.toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = dateObj.toDateString() === yesterday.toDateString();

    const formatted = dateObj.toLocaleDateString(
      language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
      { day: 'numeric', month: 'short' }
    );

    if (isToday) return `${getTranslation(language, 'today')} (${formatted})`;
    if (isYesterday) return `${getTranslation(language, 'yesterday')} (${formatted})`;

    return dateObj.toLocaleDateString(
      language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
      { day: 'numeric', month: 'short', year: 'numeric' }
    );
  };

  const isExpense = editableData.type === 'expense';

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-primary/70 backdrop-blur-[2px] flex flex-col justify-end sm:justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-confirm-title"
    >
      <div className="relative w-full max-w-lg mx-auto bg-surface-card rounded-3xl p-6 shadow-elevated border border-surface-border flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header bar */}
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <span
              id="voice-confirm-title"
              className={`px-3.5 py-1.5 rounded-xl border text-sm font-extrabold flex items-center gap-1.5 ${
                isExpense
                  ? 'bg-danger-50 border-danger-200 text-danger-800'
                  : 'bg-success-50 border-success-200 text-success-800'
              }`}
            >
              {isExpense ? <ArrowDownRight size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
              {isExpense ? getTranslation(language, 'addExpense') : getTranslation(language, 'addIncome')}
            </span>
          </div>

          <button
            onClick={() => dispatch(closeConfirmationModal())}
            type="button"
            aria-label={getTranslation(language, 'cancel')}
            className="min-w-[48px] min-h-[48px] rounded-2xl border border-surface-border text-ink-secondary hover:bg-surface-subtle flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </div>

        {/* Ambiguity Alert Notice */}
        {isAmbiguous && (
          <div className="mt-4 p-3.5 rounded-2xl bg-warning-50 border border-warning-200 flex items-start gap-3 text-warning-800 text-sm">
            <AlertTriangle size={20} className="text-warning-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-extrabold">{getTranslation(language, 'checkDetails')}</p>
              <p className="mt-0.5">{confirmationPrompt || getTranslation(language, 'ambiguousHint')}</p>
            </div>
          </div>
        )}

        {/* Big Amount and Category Presentation */}
        <div className="flex flex-col items-center justify-center my-5 p-5 rounded-2xl bg-surface-base border border-surface-border">
          <CategoryIcon category={editableData.category} size="lg" className="mb-3" />

          {isEditing ? (
            <div className="w-full flex items-center justify-center gap-1.5 my-2">
              <span className="text-3xl font-black text-ink-primary">₹</span>
              <input
                type="number"
                min="1"
                step="any"
                value={editableData.amount || ''}
                onChange={(e) => setEditableData({ ...editableData, amount: e.target.value })}
                aria-label={getTranslation(language, 'amount')}
                className="w-44 text-center text-4xl font-black bg-surface-card rounded-2xl border-2 border-primary-500 py-2 text-ink-primary focus:outline-none"
                placeholder="0"
                autoFocus
              />
            </div>
          ) : (
            <AmountDisplay
              amount={editableData.amount}
              type={isExpense ? 'expense' : 'income'}
              size="xl"
              showSign={true}
              className="my-1"
            />
          )}

          <p className="text-lg font-extrabold text-ink-primary mt-1">
            {editableData.category
              ? editableData.categoryName || getTranslation(language, 'categories', editableData.category)
              : getTranslation(language, 'selectCategory')}
          </p>

          {/* Raw spoken utterance with replay button */}
          {rawVoiceText && (
            <div className="flex items-center gap-2 mt-3 px-3.5 py-1.5 rounded-2xl bg-secondary-50 border border-secondary-200 max-w-full">
              <span className="text-xs font-bold text-secondary-800 shrink-0">
                {getTranslation(language, 'youSaid')}
              </span>
              <p className="text-sm text-ink-primary font-bold truncate">
                &ldquo;{rawVoiceText}&rdquo;
              </p>
              <button
                type="button"
                onClick={handleReplaySpoken}
                aria-label={getTranslation(language, 'listenBtn')}
                className="min-w-[44px] min-h-[44px] rounded-xl text-secondary-700 hover:bg-secondary-100 flex items-center justify-center shrink-0"
              >
                <Volume2 size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Visual Picture Category Picker for Expenses */}
        {isExpense && (
          <div
            className={`mb-4 p-3 rounded-2xl border transition-colors ${
              categoryError
                ? 'bg-danger-50 border-danger-600'
                : !editableData.category
                ? 'bg-warning-50 border-warning-200'
                : 'bg-surface-base border-surface-border'
            }`}
          >
            <p className="text-xs font-extrabold text-ink-secondary mb-2.5">
              {getTranslation(language, 'selectCategory')}
            </p>
            {categoryError && (
              <p className="text-sm font-bold text-danger-700 mb-2">
                {getTranslation(language, 'pleaseSelectCategory')}
              </p>
            )}
            <div className="grid grid-cols-4 gap-2">
              {EXPENSE_CATEGORIES.map((catKey) => {
                const isSelected = editableData.category === catKey;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => {
                      setEditableData({
                        ...editableData,
                        category: catKey,
                        categoryName: getTranslation(language, 'categories', catKey),
                      });
                      setCategoryError(false);
                    }}
                    className={`relative min-h-[76px] flex flex-col items-center justify-center p-2 rounded-2xl border-2 transition-all active:scale-95 ${
                      isSelected
                        ? 'bg-primary-50 border-primary-500 shadow-card'
                        : 'bg-surface-card border-surface-border hover:border-surface-strong'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary-500 text-white flex items-center justify-center">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                    <CategoryIcon category={catKey} size="sm" />
                    <span className="text-xs font-bold text-ink-primary mt-1.5 text-center line-clamp-1">
                      {getTranslation(language, 'categories', catKey)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Details Checklist */}
        <div className="space-y-2.5 mb-5 text-sm">
          {isEditing ? (
            <div className="flex flex-col gap-2 p-3 rounded-2xl bg-surface-base border border-surface-border">
              <div className="flex items-center justify-between">
                <span className="text-ink-secondary font-bold text-xs flex items-center gap-1.5">
                  <Calendar size={14} aria-hidden="true" />
                  {getTranslation(language, 'date')}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSetQuickDate(0)}
                    className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold bg-surface-card border border-surface-border text-ink-primary"
                  >
                    {getTranslation(language, 'today')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetQuickDate(1)}
                    className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold bg-surface-card border border-surface-border text-ink-primary"
                  >
                    {getTranslation(language, 'yesterday')}
                  </button>
                </div>
              </div>
              <input
                type="date"
                value={toDateInputValue(editableData.date)}
                onChange={(e) => {
                  const [y, m, d] = e.target.value.split('-').map(Number);
                  const newDate = new Date();
                  newDate.setFullYear(y, m - 1, d);
                  setEditableData({ ...editableData, date: newDate.toISOString() });
                }}
                className="w-full min-h-[48px] bg-surface-card border border-surface-strong rounded-xl px-3 py-2 text-sm font-bold text-ink-primary"
              />
            </div>
          ) : (
            <div className="flex items-center justify-between py-2.5 px-3.5 rounded-2xl bg-surface-base border border-surface-border">
              <span className="text-ink-secondary font-semibold">{getTranslation(language, 'date')}</span>
              <span className="font-bold text-ink-primary flex items-center gap-1.5">
                <Calendar size={15} className="text-secondary-600" aria-hidden="true" />
                {formatDisplayDate(editableData.date)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between py-2.5 px-3.5 rounded-2xl bg-surface-base border border-surface-border">
            <span className="text-ink-secondary font-semibold">{getTranslation(language, 'paymentMethod')}</span>
            {isEditing ? (
              <select
                value={editableData.paymentMethod || 'cash'}
                onChange={(e) => setEditableData({ ...editableData, paymentMethod: e.target.value })}
                className="min-h-[44px] bg-surface-card border border-surface-strong rounded-xl px-3 py-1.5 text-sm font-bold text-ink-primary"
              >
                <option value="cash">{getTranslation(language, 'cash')}</option>
                <option value="upi">{getTranslation(language, 'upi')}</option>
                <option value="bank">{getTranslation(language, 'bank')}</option>
                <option value="card">{getTranslation(language, 'card')}</option>
              </select>
            ) : (
              <span className="font-bold text-ink-primary text-sm">
                {getTranslation(language, editableData.paymentMethod || 'cash')}
              </span>
            )}
          </div>

          {isEditing && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-ink-secondary">{getTranslation(language, 'notes')}</label>
              <input
                type="text"
                value={editableData.description || ''}
                onChange={(e) => setEditableData({ ...editableData, description: e.target.value })}
                placeholder={getTranslation(language, 'notesExpensePlaceholder')}
                className="min-h-[48px] bg-surface-card border border-surface-strong rounded-2xl px-3.5 py-2.5 text-base font-medium text-ink-primary focus:outline-none focus:border-primary-500"
              />
            </div>
          )}
        </div>

        {/* Primary Action Buttons — Green for Confirm/Success */}
        <div className="space-y-3">
          <BigButton
            onClick={handleConfirmSave}
            variant="success"
            icon={Check}
            size="xl"
            disabled={!editableData.amount || Number(editableData.amount) <= 0}
            className="w-full"
          >
            {getTranslation(language, 'confirmSave')}
          </BigButton>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setIsEditing(!isEditing)}
              type="button"
              className="min-h-[52px] flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-surface-subtle hover:bg-surface-border border border-surface-border text-ink-primary font-bold text-sm transition-colors"
            >
              <Edit3 size={18} aria-hidden="true" />
              <span>{isEditing ? getTranslation(language, 'doneEditing') : getTranslation(language, 'manualEdit')}</span>
            </button>

            <button
              onClick={handleTryAgain}
              type="button"
              className="min-h-[52px] flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-primary-50 hover:bg-primary-100 border border-primary-200 text-primary-700 font-bold text-sm transition-colors"
            >
              <RotateCcw size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'tryAgain')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
