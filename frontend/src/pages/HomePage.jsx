import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Plus, Minus, ArrowUpRight, ArrowDownRight, Wallet, ChevronRight, ReceiptText } from 'lucide-react';
import { fetchSummary, fetchTransactions } from '../store/transactionSlice.js';
import AmountDisplay from '../components/common/AmountDisplay.jsx';
import MicButton from '../components/common/MicButton.jsx';
import BigButton from '../components/common/BigButton.jsx';
import AudioSummaryPlayer from '../components/common/AudioSummaryPlayer.jsx';
import TransactionCard from '../components/transactions/TransactionCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { getTranslation } from '../utils/i18n.js';

export default function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { summary, items: transactions } = useSelector((state) => state.transactions);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    dispatch(fetchSummary({ period: 'today', language }));
    dispatch(fetchTransactions({ period: 'today', limit: 5 }));
  }, [dispatch, language]);

  const recentTransactions = transactions.slice(0, 5);
  const todayLabel = new Date().toLocaleDateString(
    language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
    { weekday: 'short', day: 'numeric', month: 'short' }
  );

  return (
    <div className="pb-28 pt-4 px-4 space-y-6">
      {/* Friendly Greeting & Today Date */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-ink-secondary">
            {getTranslation(language, 'greeting')},
          </p>
          <h2 className="text-2xl font-black text-ink-primary tracking-tight">
            {user?.name || getTranslation(language, 'defaultUser')}
          </h2>
        </div>
        <span className="px-3.5 py-1.5 rounded-xl bg-secondary-50 border border-secondary-200 text-secondary-800 text-sm font-bold">
          {todayLabel}
        </span>
      </div>

      {/* Primary Voice Action — Warm Orange Hero */}
      <MicButton />

      {/* Clean, Tinted Today's Summary */}
      <section
        aria-label={getTranslation(language, 'todayExpense')}
        className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-4"
      >
        <div className="p-4 rounded-2xl bg-danger-50/80 border border-danger-200">
          <span className="text-sm font-bold text-danger-800 flex items-center gap-1.5">
            <ArrowDownRight size={17} className="text-danger-600" aria-hidden="true" />
            {getTranslation(language, 'todayExpense')}
          </span>
          <div className="mt-1">
            <AmountDisplay
              amount={summary.totalExpense}
              type="expense"
              size="xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-success-50 border border-success-200">
            <span className="text-xs font-bold text-success-800 flex items-center gap-1">
              <ArrowUpRight size={15} aria-hidden="true" />
              {getTranslation(language, 'todayIncome')}
            </span>
            <AmountDisplay
              amount={summary.totalIncome}
              type="income"
              size="md"
              className="mt-1"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-secondary-50 border border-secondary-200">
            <span className="text-xs font-bold text-secondary-800 flex items-center gap-1">
              <Wallet size={15} aria-hidden="true" />
              {getTranslation(language, 'netBalance')}
            </span>
            <AmountDisplay
              amount={summary.netBalance}
              type="balance"
              size="md"
              className="mt-1"
            />
          </div>
        </div>
      </section>

      {/* Listen to Today's Summary (Teal) */}
      <AudioSummaryPlayer period="today" />

      {/* Manual Entry Alternatives */}
      <div className="grid grid-cols-2 gap-3">
        <BigButton
          onClick={() => navigate('/add-expense')}
          variant="expense"
          icon={Minus}
          size="lg"
        >
          {getTranslation(language, 'addExpense')}
        </BigButton>

        <BigButton
          onClick={() => navigate('/add-income')}
          variant="income"
          icon={Plus}
          size="lg"
        >
          {getTranslation(language, 'addIncome')}
        </BigButton>
      </div>

      {/* Recent Transactions List */}
      <section aria-label={getTranslation(language, 'recentTransactions')} className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-lg text-ink-primary">
            {getTranslation(language, 'recentTransactions')}
          </h3>
          <button
            onClick={() => navigate('/history')}
            type="button"
            className="min-h-[44px] px-3.5 rounded-xl bg-secondary-50 border border-secondary-200 flex items-center gap-1 text-sm font-bold text-secondary-800 hover:bg-secondary-100 transition-colors"
          >
            <span>{getTranslation(language, 'viewAll')}</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="space-y-2.5">
            {recentTransactions.map((txn) => (
              <TransactionCard key={txn._id || txn.offlineId} transaction={txn} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ReceiptText}
            title={getTranslation(language, 'noTransactions')}
            hint={getTranslation(language, 'noTransactionsHint')}
          />
        )}
      </section>
    </div>
  );
}
