import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, AlertCircle, Volume2, Mic } from 'lucide-react';
import { addTransaction } from '../store/transactionSlice.js';
import { openVoiceModal } from '../store/uiSlice.js';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import CategoryIcon from '../components/common/CategoryIcon.jsx';
import BigButton from '../components/common/BigButton.jsx';
import { getTranslation } from '../utils/i18n.js';
import confetti from 'canvas-confetti';

const EXPENSE_CATEGORIES = [
  { key: 'groceries' },
  { key: 'travel' },
  { key: 'food' },
  { key: 'bills' },
  { key: 'health' },
  { key: 'shopping' },
  { key: 'other' },
];

export default function AddExpensePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { speak } = useSpeechSynthesis();

  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categoryError, setCategoryError] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleQuickAmount = (val) => {
    setAmount(String((Number(amount) || 0) + val));
  };

  const createDateObject = (dateStr) => {
    if (!dateStr) return new Date();
    const todayStr = new Date().toISOString().split('T')[0];
    if (dateStr === todayStr) return new Date();
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date();
    dt.setFullYear(y, m - 1, d);
    return dt;
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    setCategoryError(false);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    if (!selectedCategory) {
      setCategoryError(true);
      speak(getTranslation(language, 'pleaseSelectCategory'), language);
      return;
    }

    setIsSubmitting(true);
    const catName = getTranslation(language, 'categories', selectedCategory);

    try {
      await dispatch(
        addTransaction({
          type: 'expense',
          amount: Number(amount),
          category: selectedCategory,
          categoryName: catName,
          description: description.trim(),
          date: createDateObject(date).toISOString(),
          paymentMethod,
          source: 'manual',
        })
      ).unwrap();

      try {
        confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
      } catch (_) {}

      navigate('/');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayObj = new Date();
  yesterdayObj.setDate(yesterdayObj.getDate() - 1);
  const yesterdayStr = yesterdayObj.toISOString().split('T')[0];

  return (
    <div className="pb-28 pt-4 px-4 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => (step === 2 ? setStep(1) : navigate(-1))}
            type="button"
            aria-label={getTranslation(language, 'cancel')}
            className="min-w-[48px] min-h-[48px] rounded-2xl bg-surface-card border border-surface-border text-ink-primary flex items-center justify-center active:scale-95 shadow-card"
          >
            <ArrowLeft size={22} />
          </button>
          <h2 className="text-xl font-black text-ink-primary">
            {step === 1
              ? getTranslation(language, 'addExpense')
              : getTranslation(language, 'selectCategory')}
          </h2>
        </div>

        <span className="text-sm font-extrabold px-3 py-1.5 rounded-xl bg-secondary-50 border border-secondary-200 text-secondary-800">
          {step}/2
        </span>
      </div>

      {/* Quick Voice Shortcut (Orange) */}
      {step === 1 && (
        <button
          type="button"
          onClick={() => dispatch(openVoiceModal())}
          className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-primary-50 border border-primary-200 text-primary-700 font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-100 transition-colors shadow-card"
        >
          <Mic size={18} aria-hidden="true" />
          <span>{getTranslation(language, 'tapToSpeak')}</span>
        </button>
      )}

      {step === 1 ? (
        <form onSubmit={handleNextStep} className="space-y-5">
          {/* Huge Amount Input Display */}
          <div className="p-6 rounded-3xl bg-danger-50 border-2 border-danger-200 flex flex-col items-center justify-center shadow-card">
            <label htmlFor="expense-amount-input" className="text-sm font-bold text-danger-800 mb-2">
              {getTranslation(language, 'amount')}
            </label>
            <div className="flex items-center justify-center gap-1">
              <span className="text-4xl font-black text-danger-600">₹</span>
              <input
                id="expense-amount-input"
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                autoFocus
                className="w-48 text-center text-5xl font-black text-danger-700 bg-transparent focus:outline-none placeholder:text-danger-200 tabular-nums"
              />
            </div>

            <div className="flex flex-wrap justify-center gap-2 mt-5">
              {[50, 100, 200, 500].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAmount(val)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-surface-card text-sm font-bold text-danger-700 border border-danger-200 shadow-card active:scale-95"
                >
                  +₹{val}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method Toggle */}
          <div className="space-y-2">
            <label className="text-sm font-extrabold text-ink-primary block">
              {getTranslation(language, 'paymentMethod')}
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {['cash', 'upi', 'bank'].map((m) => {
                const isSelected = paymentMethod === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`min-h-[52px] py-3 px-2 rounded-2xl font-bold text-sm border transition-all active:scale-95 shadow-card ${
                      isSelected
                        ? 'bg-secondary-500 text-white border-secondary-600'
                        : 'bg-surface-card text-ink-primary border-surface-border hover:border-surface-strong'
                    }`}
                  >
                    {getTranslation(language, m)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date and Description Inputs */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="expense-date" className="text-sm font-extrabold text-ink-primary">
                  {getTranslation(language, 'date')}
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDate(todayStr)}
                    className={`min-h-[36px] text-xs px-3 py-1 rounded-xl font-bold border ${
                      date === todayStr
                        ? 'bg-secondary-50 text-secondary-800 border-secondary-200'
                        : 'bg-surface-card text-ink-secondary border-surface-border'
                    }`}
                  >
                    {getTranslation(language, 'today')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDate(yesterdayStr)}
                    className={`min-h-[36px] text-xs px-3 py-1 rounded-xl font-bold border ${
                      date === yesterdayStr
                        ? 'bg-secondary-50 text-secondary-800 border-secondary-200'
                        : 'bg-surface-card text-ink-secondary border-surface-border'
                    }`}
                  >
                    {getTranslation(language, 'yesterday')}
                  </button>
                </div>
              </div>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[50px] px-3.5 py-2.5 rounded-2xl bg-surface-card border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500 shadow-card"
              />
            </div>

            <div>
              <label htmlFor="expense-notes" className="text-sm font-extrabold text-ink-primary mb-1.5 block">
                {getTranslation(language, 'notes')}
              </label>
              <input
                id="expense-notes"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={getTranslation(language, 'notesExpensePlaceholder')}
                className="w-full min-h-[50px] px-3.5 py-2.5 rounded-2xl bg-surface-card border border-surface-strong text-base font-medium text-ink-primary focus:outline-none focus:border-primary-500 shadow-card"
              />
            </div>
          </div>

          {/* Next Button */}
          <div className="pt-2">
            <BigButton
              type="submit"
              disabled={!amount || Number(amount) <= 0}
              variant="primary"
              icon={ArrowRight}
              size="xl"
              className="w-full"
            >
              {getTranslation(language, 'next')}
            </BigButton>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Amount Summary Pill + Audio Prompt */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-danger-50 border border-danger-200 shadow-card">
            <div>
              <p className="text-xs font-bold text-danger-800">
                {getTranslation(language, 'amount')}
              </p>
              <p className="text-3xl font-black text-danger-700 tabular-nums">₹{Number(amount).toLocaleString('en-IN')}</p>
            </div>
            <button
              type="button"
              onClick={() => speak(getTranslation(language, 'pleaseSelectCategory'), language)}
              aria-label={getTranslation(language, 'listenBtn')}
              className="min-w-[48px] min-h-[48px] rounded-2xl bg-surface-card border border-danger-200 text-danger-700 flex items-center justify-center shadow-card active:scale-95"
            >
              <Volume2 size={22} />
            </button>
          </div>

          {categoryError && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-danger-50 border border-danger-600 text-sm font-bold text-danger-800" role="alert">
              <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
              <span>{getTranslation(language, 'pleaseSelectCategory')}</span>
            </div>
          )}

          {/* Large Pictorial Category Selection Grid */}
          <div className="grid grid-cols-2 gap-3">
            {EXPENSE_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.key);
                    setCategoryError(false);
                  }}
                  className={`relative min-h-[120px] flex flex-col items-center justify-center p-4 rounded-3xl border-2 transition-all active:scale-95 shadow-card ${
                    isSelected
                      ? 'bg-primary-50 border-primary-500'
                      : categoryError
                      ? 'bg-surface-card border-danger-600 hover:border-ink-secondary'
                      : 'bg-surface-card border-surface-border hover:border-surface-strong'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  )}
                  <CategoryIcon category={cat.key} size="lg" />
                  <span className="text-sm font-extrabold text-ink-primary mt-2.5 text-center leading-tight">
                    {getTranslation(language, 'categories', cat.key)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Green Save Button */}
          <div className="pt-2">
            <BigButton
              type="submit"
              disabled={isSubmitting}
              variant="success"
              icon={Check}
              size="xl"
              className="w-full"
            >
              {isSubmitting ? getTranslation(language, 'saving') : getTranslation(language, 'confirmSave')}
            </BigButton>
          </div>
        </form>
      )}
    </div>
  );
}
