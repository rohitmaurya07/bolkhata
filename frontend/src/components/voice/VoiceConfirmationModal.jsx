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
      setIsEditing(isAmbiguous); // Open edit fields directly if input was ambiguous!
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

    // If intent was planned expense
    if (editableData.source === 'planned' || editableData.action === 'planned_expense') {
      const dueDate = editableData.date ? new Date(editableData.date) : new Date();
      await dispatch(
        addPlannedExpense({
          title: editableData.description || 'Upcoming bill',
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
          categoryName: editableData.categoryName || 'Other',
          categoryIcon: editableData.categoryIcon || 'Wallet',
          description: editableData.description || '',
          date: editableData.date ? new Date(editableData.date).toISOString() : new Date().toISOString(),
          paymentMethod: editableData.paymentMethod || 'cash',
          source: 'voice',
          rawVoiceText,
        })
      );
    }

    // Trigger cheerful confetti effect!
    try {
      confetti({
        particleCount: 40,
        spread: 60,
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
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center p-4">
      <div className="relative w-full max-w-md mx-auto bg-white rounded-3xl p-6 shadow-2xl border border-warm-300 animate-slide-up flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header bar */}
        <div className="flex items-center justify-between pb-3 border-b border-warm-200">
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1 ${
                isExpense
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {isExpense ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
              {isExpense ? getTranslation(language, 'addExpense') : getTranslation(language, 'addIncome')}
            </span>
          </div>

          <button
            onClick={() => dispatch(closeConfirmationModal())}
            type="button"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 active:scale-90"
          >
            <X size={20} />
          </button>
        </div>

        {/* Ambiguity Alert Notice */}
        {isAmbiguous && (
          <div className="mt-3 p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-amber-900 text-xs">
            <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Please check transaction details:</p>
              <p>{confirmationPrompt || 'Amount or category was unclear from voice. Please review before saving.'}</p>
            </div>
          </div>
        )}

        {/* Big Amount and Category Presentation */}
        <div className="flex flex-col items-center justify-center my-5 p-4 rounded-3xl bg-warm-100 border border-warm-300">
          <CategoryIcon category={editableData.category} size="lg" className="mb-2" />

          {/* If Editing Amount */}
          {isEditing ? (
            <div className="w-full flex items-center justify-center gap-1 my-2">
              <span className="text-3xl font-extrabold text-slate-800">₹</span>
              <input
                type="number"
                min="1"
                step="any"
                value={editableData.amount || ''}
                onChange={(e) => setEditableData({ ...editableData, amount: e.target.value })}
                className="w-40 text-center text-4xl font-black bg-white rounded-2xl border-2 border-brand-500 py-1 text-slate-900 focus:outline-none"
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

          <p className="text-base font-extrabold text-slate-800 mt-1">
            {editableData.category
              ? editableData.categoryName || getTranslation(language, 'categories', editableData.category)
              : getTranslation(language, 'selectCategory')}
          </p>

          {/* Raw spoken utterance with replay button */}
          {rawVoiceText && (
            <div className="flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-white border border-warm-300 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {language === 'hi' ? 'आपने कहा:' : language === 'pa' ? 'ਤੁਸੀਂ ਕਿਹਾ:' : 'You said:'}
              </span>
              <p className="text-xs text-slate-800 font-bold italic truncate max-w-[180px]">
                &ldquo;{rawVoiceText}&rdquo;
              </p>
              <button
                type="button"
                onClick={handleReplaySpoken}
                className="p-1 rounded-full text-brand-600 hover:text-brand-800 hover:bg-brand-50 active:scale-90 transition-all shrink-0"
                title="Hear user words repeated"
              >
                <Volume2 size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Visual Picture Category Picker for Expenses */}
        {isExpense && (
          <div
            className={`mb-4 p-2.5 rounded-2xl border transition-all ${
              categoryError
                ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-300/50'
                : !editableData.category
                ? 'bg-amber-50/70 border-amber-200'
                : 'bg-warm-50 border-warm-200'
            }`}
          >
            <p className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
              {getTranslation(language, 'selectCategory')}
            </p>
            {categoryError && (
              <p className="text-xs font-bold text-rose-700 mb-2">
                {getTranslation(language, 'pleaseSelectCategory')}
              </p>
            )}
            <div className="grid grid-cols-4 gap-1.5">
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
                    className={`relative flex flex-col items-center p-1.5 rounded-xl border transition-all active:scale-95 ${
                      isSelected
                        ? 'bg-brand-50 border-brand-500 ring-2 ring-brand-500/30 shadow-sm'
                        : 'bg-white border-warm-300'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-600 text-white flex items-center justify-center">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}
                    <CategoryIcon category={catKey} size="sm" />
                    <span className="text-[10px] font-bold text-slate-700 mt-1 text-center line-clamp-1">
                      {getTranslation(language, 'categories', catKey)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Details Checklist (Payment method, date, description) */}
        <div className="space-y-2 mb-5 text-sm">
          {/* Date Row */}
          {isEditing ? (
            <div className="flex flex-col gap-1.5 p-2.5 rounded-xl bg-warm-50 border border-warm-200">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium text-xs flex items-center gap-1">
                  <Calendar size={13} className="text-slate-400" />
                  {getTranslation(language, 'date')}:
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSetQuickDate(0)}
                    className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white border border-warm-300 text-slate-700 active:scale-95 shadow-xs"
                  >
                    {getTranslation(language, 'today')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetQuickDate(1)}
                    className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white border border-warm-300 text-slate-700 active:scale-95 shadow-xs"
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
                className="w-full bg-white border border-warm-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-brand-500"
              />
            </div>
          ) : (
            <div className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-warm-50 border border-warm-200">
              <span className="text-slate-500 font-medium">{getTranslation(language, 'date')}:</span>
              <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                <Calendar size={13} className="text-slate-400" />
                {formatDisplayDate(editableData.date)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-warm-50 border border-warm-200">
            <span className="text-slate-500 font-medium">{getTranslation(language, 'paymentMethod')}:</span>
            {isEditing ? (
              <select
                value={editableData.paymentMethod || 'cash'}
                onChange={(e) => setEditableData({ ...editableData, paymentMethod: e.target.value })}
                className="bg-white border border-warm-300 rounded-lg px-2 py-1 text-xs font-bold"
              >
                <option value="cash">{getTranslation(language, 'cash')}</option>
                <option value="upi">{getTranslation(language, 'upi')}</option>
                <option value="bank">{getTranslation(language, 'bank')}</option>
                <option value="card">{getTranslation(language, 'card')}</option>
              </select>
            ) : (
              <span className="font-bold text-slate-800 uppercase tracking-wider text-xs">
                {getTranslation(language, editableData.paymentMethod || 'cash')}
              </span>
            )}
          </div>

          {/* Description input if editing */}
          {isEditing && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500">Note / Description:</label>
              <input
                type="text"
                value={editableData.description || ''}
                onChange={(e) => setEditableData({ ...editableData, description: e.target.value })}
                placeholder="Add optional note"
                className="bg-white border border-warm-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>
          )}
        </div>

        {/* Primary Action Buttons */}
        <div className="space-y-2.5">
          <BigButton
            onClick={handleConfirmSave}
            variant="primary"
            icon={Check}
            disabled={!editableData.amount || Number(editableData.amount) <= 0}
            className="w-full"
          >
            {getTranslation(language, 'confirmSave')}
          </BigButton>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              type="button"
              className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-2xl bg-white border border-warm-300 hover:border-slate-400 text-slate-700 font-bold text-sm active:scale-95 transition-all"
            >
              <Edit3 size={16} />
              <span>{isEditing ? 'Done Editing' : getTranslation(language, 'manualEdit')}</span>
            </button>

            <button
              onClick={handleTryAgain}
              type="button"
              className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-2xl bg-white border border-warm-300 hover:border-slate-400 text-slate-700 font-bold text-sm active:scale-95 transition-all"
            >
              <RotateCcw size={16} />
              <span>{getTranslation(language, 'tryAgain')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

