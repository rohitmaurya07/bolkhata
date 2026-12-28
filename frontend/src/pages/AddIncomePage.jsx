import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Mic } from 'lucide-react';
import { addTransaction } from '../store/transactionSlice.js';
import { openVoiceModal } from '../store/uiSlice.js';
import CategoryIcon from '../components/common/CategoryIcon.jsx';
import BigButton from '../components/common/BigButton.jsx';
import { getTranslation } from '../utils/i18n.js';
import confetti from 'canvas-confetti';

const INCOME_CATEGORIES = [
  { key: 'salary' },
  { key: 'business' },
  { key: 'other' },
];

export default function AddIncomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const language = useSelector((state) => state.auth.language) || 'hi';

  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('salary');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    setIsSubmitting(true);
    const catName = getTranslation(language, 'categories', selectedCategory);

    try {
      await dispatch(
        addTransaction({
          type: 'income',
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
        confetti({ particleCount: 35, spread: 55, origin: { y: 0.8 } });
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
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          type="button"
          aria-label={getTranslation(language, 'cancel')}
          className="min-w-[48px] min-h-[48px] rounded-2xl bg-surface-card border border-surface-border text-ink-primary flex items-center justify-center active:scale-95 shadow-card"
        >
          <ArrowLeft size={22} />
        </button>
        <h2 className="text-xl font-black text-ink-primary">
          {getTranslation(language, 'addIncome')}
        </h2>
      </div>

      {/* Quick Voice Shortcut */}
      <button
        type="button"
        onClick={() => dispatch(openVoiceModal())}
        className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-primary-50 border border-primary-200 text-primary-700 font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-100 transition-colors shadow-card"
      >
        <Mic size={18} aria-hidden="true" />
        <span>{getTranslation(language, 'tapToSpeak')}</span>
      </button>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Huge Amount Input Display */}
        <div className="p-6 rounded-3xl bg-success-50 border-2 border-success-200 flex flex-col items-center justify-center shadow-card">
          <label htmlFor="income-amount-input" className="text-sm font-bold text-success-800 mb-2">
            {getTranslation(language, 'amount')}
          </label>
          <div className="flex items-center justify-center gap-1">
            <span className="text-4xl font-black text-success-600">₹</span>
            <input
              id="income-amount-input"
              type="number"
              min="1"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              autoFocus
              className="w-48 text-center text-5xl font-black text-success-700 bg-transparent focus:outline-none placeholder:text-success-200 tabular-nums"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {[500, 1000, 2000, 5000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickAmount(val)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-surface-card text-sm font-bold text-success-700 border border-success-200 shadow-card active:scale-95"
              >
                +₹{val}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Category Selection Grid */}
        <div className="space-y-2">
          <label className="text-sm font-extrabold text-ink-primary block">
            {getTranslation(language, 'category')}
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {INCOME_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`relative min-h-[108px] flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all active:scale-95 shadow-card ${
                    isSelected
                      ? 'bg-success-50 border-success-600'
                      : 'bg-surface-card border-surface-border hover:border-surface-strong'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-success-600 text-white flex items-center justify-center">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                  <CategoryIcon category={cat.key} size="md" />
                  <span className="text-xs font-extrabold text-ink-primary mt-2 text-center line-clamp-2 leading-tight">
                    {getTranslation(language, 'categories', cat.key)}
                  </span>
                </button>
              );
            })}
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
              <label htmlFor="income-date" className="text-sm font-extrabold text-ink-primary">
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
              id="income-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[50px] px-3.5 py-2.5 rounded-2xl bg-surface-card border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500 shadow-card"
            />
          </div>

          <div>
            <label htmlFor="income-notes" className="text-sm font-extrabold text-ink-primary mb-1.5 block">
              {getTranslation(language, 'notes')}
            </label>
            <input
              id="income-notes"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={getTranslation(language, 'notesIncomePlaceholder')}
              className="w-full min-h-[50px] px-3.5 py-2.5 rounded-2xl bg-surface-card border border-surface-strong text-base font-medium text-ink-primary focus:outline-none focus:border-primary-500 shadow-card"
            />
          </div>
        </div>

        {/* Green Save Button */}
        <div className="pt-2">
          <BigButton
            type="submit"
            disabled={!amount || Number(amount) <= 0 || isSubmitting}
            variant="success"
            icon={Check}
            size="xl"
            className="w-full"
          >
            {isSubmitting ? getTranslation(language, 'saving') : getTranslation(language, 'confirmSave')}
          </BigButton>
        </div>
      </form>
    </div>
  );
}
