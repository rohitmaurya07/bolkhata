import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, Edit3, Lightbulb, Check } from 'lucide-react';
import { fetchBudget, saveBudget } from '../store/budgetSlice.js';
import AmountDisplay from '../components/common/AmountDisplay.jsx';
import { getTranslation } from '../utils/i18n.js';

export default function BudgetPage() {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { data: budgetData } = useSelector((state) => state.budget);

  const currentMonth = new Date().toISOString().slice(0, 7);
  const [isEditing, setIsEditing] = useState(false);
  const [newBudgetAmount, setNewBudgetAmount] = useState('');

  useEffect(() => {
    dispatch(fetchBudget(currentMonth));
  }, [dispatch, currentMonth]);

  const {
    totalBudget = 0,
    totalSpent = 0,
    remaining = 0,
    percentageUsed = 0,
    isOverBudget = false,
    overBudgetAmount = 0,
  } = budgetData || {};

  const handleSave = async (e) => {
    e.preventDefault();
    if (!newBudgetAmount || Number(newBudgetAmount) < 0) return;

    await dispatch(
      saveBudget({
        month: currentMonth,
        totalBudget: Number(newBudgetAmount),
      })
    );
    setIsEditing(false);
  };

  let meterColor = 'bg-success-600';
  if (isOverBudget) meterColor = 'bg-danger-600';
  else if (percentageUsed > 80) meterColor = 'bg-warning-600';

  const overBudgetMessage = getTranslation(language, 'overBudgetDesc').replace(
    '{amount}',
    overBudgetAmount.toLocaleString('en-IN')
  );

  return (
    <div className="pb-28 pt-4 px-4 space-y-5">
      {/* Page Title */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-black text-ink-primary">
            {getTranslation(language, 'budget')}
          </h2>
          <p className="text-sm text-ink-secondary font-medium">
            {new Date().toLocaleDateString(
              language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
              { month: 'long', year: 'numeric' }
            )}
          </p>
        </div>

        <button
          onClick={() => {
            setNewBudgetAmount(String(totalBudget || ''));
            setIsEditing(!isEditing);
          }}
          type="button"
          className="min-h-[48px] flex items-center gap-2 px-4 py-2 rounded-2xl bg-primary-50 border border-primary-200 hover:bg-primary-100 text-sm font-bold text-primary-700 shadow-card active:scale-95"
        >
          <Edit3 size={16} aria-hidden="true" />
          <span>{isEditing ? getTranslation(language, 'cancel') : getTranslation(language, 'setBudget')}</span>
        </button>
      </div>

      {/* Over-budget alert */}
      {isOverBudget && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-danger-50 border-2 border-danger-200 text-danger-800 flex items-start gap-3 shadow-card"
        >
          <AlertTriangle size={24} className="text-danger-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-extrabold text-base">{getTranslation(language, 'overBudget')}</h3>
            <p className="text-sm mt-0.5 font-medium">{overBudgetMessage}</p>
          </div>
        </div>
      )}

      {/* Main Budget Card */}
      <div className="p-6 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-surface-base border border-surface-border">
            <span className="text-xs font-bold text-ink-secondary block">
              {getTranslation(language, 'totalBudget')}
            </span>
            <div className="mt-1">
              <AmountDisplay amount={totalBudget} size="lg" type="neutral" />
            </div>
          </div>

          <div
            className={`p-3.5 rounded-2xl border text-right ${
              isOverBudget
                ? 'bg-danger-50 border-danger-200'
                : 'bg-success-50 border-success-200'
            }`}
          >
            <span
              className={`text-xs font-bold block ${
                isOverBudget ? 'text-danger-800' : 'text-success-800'
              }`}
            >
              {getTranslation(language, 'remaining')}
            </span>
            <div className="mt-1">
              <AmountDisplay
                amount={remaining}
                size="lg"
                type={isOverBudget ? 'expense' : 'income'}
              />
            </div>
          </div>
        </div>

        {/* Visual Progress Meter */}
        <div className="space-y-2 pt-2 border-t border-surface-border">
          <div className="flex justify-between text-sm font-bold text-ink-primary">
            <span>
              {getTranslation(language, 'spentSoFar')}: ₹{totalSpent.toLocaleString('en-IN')}
            </span>
            <span>
              {percentageUsed}% {getTranslation(language, 'usedPercent')}
            </span>
          </div>

          <div className="w-full h-4 rounded-full bg-surface-subtle border border-surface-border overflow-hidden">
            <div
              className={`h-full ${meterColor} transition-all duration-300 rounded-full`}
              style={{ width: `${Math.min(100, percentageUsed)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Edit Budget Form */}
      {isEditing && (
        <form onSubmit={handleSave} className="p-5 rounded-3xl bg-surface-card border-2 border-primary-500 shadow-card space-y-3">
          <label htmlFor="budget-limit-input" className="text-sm font-extrabold text-ink-primary block">
            {getTranslation(language, 'setMonthlyLimit')}
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="budget-limit-input"
              type="number"
              min="0"
              step="100"
              value={newBudgetAmount}
              onChange={(e) => setNewBudgetAmount(e.target.value)}
              placeholder="15000"
              className="flex-1 min-h-[52px] px-4 py-2.5 rounded-2xl bg-surface-base border border-surface-strong text-xl font-black text-ink-primary focus:outline-none focus:border-primary-500"
              autoFocus
            />
            <button
              type="submit"
              className="min-h-[52px] px-5 py-2.5 rounded-2xl bg-success-600 hover:bg-success-700 text-white font-bold text-base flex items-center gap-1.5 shadow-card"
            >
              <Check size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'saveBudgetBtn')}</span>
            </button>
          </div>
        </form>
      )}

      {/* Informational Tip in Teal */}
      <div className="p-4 rounded-2xl bg-secondary-50 border border-secondary-200 text-ink-primary space-y-1 shadow-card">
        <h3 className="font-extrabold flex items-center gap-2 text-sm text-secondary-800">
          <Lightbulb size={18} className="text-secondary-600" aria-hidden="true" />
          <span>{getTranslation(language, 'budgetTipTitle')}</span>
        </h3>
        <p className="text-sm text-ink-secondary leading-relaxed">
          {getTranslation(language, 'budgetTipDesc')}
        </p>
      </div>
    </div>
  );
}
