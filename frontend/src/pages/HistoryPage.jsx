import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Download, FileText, Calendar, X, Edit3, Check, ArrowDownRight, ArrowUpRight, ReceiptText } from 'lucide-react';
import { fetchTransactions, updateTransaction } from '../store/transactionSlice.js';
import FilterTabs from '../components/transactions/FilterTabs.jsx';
import TransactionCard from '../components/transactions/TransactionCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import BigButton from '../components/common/BigButton.jsx';
import { getTranslation } from '../utils/i18n.js';
import { api } from '../api/client.js';

export default function HistoryPage() {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { items: transactions, period } = useSelector((state) => state.transactions);

  const todayStr = new Date().toISOString().split('T')[0];
  const [activePeriod, setActivePeriod] = useState(period || 'today');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);

  const [typeFilter, setTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingTransaction, setEditingTransaction] = useState(null);

  useEffect(() => {
    if (activePeriod === 'custom') {
      dispatch(fetchTransactions({ period: 'custom', startDate, endDate, limit: 'all' }));
    } else {
      dispatch(fetchTransactions({ period: activePeriod, limit: 'all' }));
    }
  }, [dispatch, activePeriod, startDate, endDate]);

  const handlePeriodChange = (newPeriod, newStart, newEnd) => {
    setActivePeriod(newPeriod);
    if (newStart) setStartDate(newStart);
    if (newEnd) setEndDate(newEnd);
  };

  const filteredTransactions = transactions.filter((t) => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (searchTerm.trim()) {
      const s = searchTerm.toLowerCase();
      const matchDesc = t.description?.toLowerCase().includes(s);
      const matchCat = t.categoryName?.toLowerCase().includes(s) || t.category?.toLowerCase().includes(s);
      const matchVoice = t.rawVoiceText?.toLowerCase().includes(s);
      if (!matchDesc && !matchCat && !matchVoice) return false;
    }
    return true;
  });

  const groupedTransactions = filteredTransactions.reduce((groups, txn) => {
    const dateObj = txn.date ? new Date(txn.date) : new Date();
    const dateKey = !isNaN(dateObj.getTime())
      ? `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`
      : 'unknown';

    if (!groups[dateKey]) {
      groups[dateKey] = {
        date: dateObj,
        items: [],
        totalExpense: 0,
        totalIncome: 0,
      };
    }
    groups[dateKey].items.push(txn);
    if (txn.type === 'expense') {
      groups[dateKey].totalExpense += Number(txn.amount) || 0;
    } else {
      groups[dateKey].totalIncome += Number(txn.amount) || 0;
    }
    return groups;
  }, {});

  const sortedDateKeys = Object.keys(groupedTransactions).sort((a, b) => {
    if (a === 'unknown') return 1;
    if (b === 'unknown') return -1;
    return new Date(b) - new Date(a);
  });

  const formatGroupHeader = (dateObj) => {
    if (isNaN(dateObj.getTime())) return getTranslation(language, 'date');
    const today = new Date();
    const isToday = dateObj.toDateString() === today.toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = dateObj.toDateString() === yesterday.toDateString();

    const formattedDate = dateObj.toLocaleDateString(
      language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
      { day: 'numeric', month: 'short' }
    );

    if (isToday) return `${getTranslation(language, 'today')} (${formattedDate})`;
    if (isYesterday) return `${getTranslation(language, 'yesterday')} (${formattedDate})`;

    return dateObj.toLocaleDateString(
      language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN',
      { weekday: 'short', day: 'numeric', month: 'short', year: dateObj.getFullYear() !== today.getFullYear() ? 'numeric' : undefined }
    );
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingTransaction) return;

    await dispatch(
      updateTransaction({
        id: editingTransaction._id || editingTransaction.offlineId,
        updates: {
          amount: Number(editingTransaction.amount),
          description: editingTransaction.description,
          paymentMethod: editingTransaction.paymentMethod,
          date: editingTransaction.date,
        },
      })
    );
    setEditingTransaction(null);
  };

  const yDate = new Date();
  yDate.setDate(yDate.getDate() - 1);

  return (
    <div className="pb-28 pt-4 px-4 space-y-5">
      {/* Page Title & Exports */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-2xl font-black text-ink-primary">
          {getTranslation(language, 'history')}
        </h2>

        <div className="flex items-center gap-2">
          <a
            href={api.getCSVUrl(activePeriod, activePeriod === 'custom' ? startDate : undefined, activePeriod === 'custom' ? endDate : undefined)}
            download
            className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-card border border-surface-border text-ink-primary hover:border-primary-500 text-xs font-bold shadow-card"
          >
            <Download size={16} aria-hidden="true" />
            <span>CSV</span>
          </a>
          <a
            href={api.getPDFUrl(activePeriod, activePeriod === 'custom' ? startDate : undefined, activePeriod === 'custom' ? endDate : undefined)}
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-secondary-50 border border-secondary-200 text-secondary-800 text-xs font-bold shadow-card"
          >
            <FileText size={16} aria-hidden="true" />
            <span>PDF</span>
          </a>
        </div>
      </div>

      {/* Period Filter Tabs */}
      <FilterTabs
        activePeriod={activePeriod}
        onChange={handlePeriodChange}
        startDate={startDate}
        endDate={endDate}
        onCustomDateChange={(s, e) => {
          setStartDate(s);
          setEndDate(e);
        }}
      />

      {/* Search & Type Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={getTranslation(language, 'search')}
            aria-label={getTranslation(language, 'search')}
            className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-2xl bg-surface-card border border-surface-border text-base font-medium text-ink-primary focus:outline-none focus:border-primary-500 shadow-card"
          />
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-surface-card border border-surface-border shadow-card">
          {[
            { key: 'all', labelKey: 'all' },
            { key: 'expense', labelKey: 'expense' },
            { key: 'income', labelKey: 'income' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTypeFilter(t.key)}
              className={`min-h-[44px] px-3 py-1.5 rounded-xl text-sm font-bold transition-colors ${
                typeFilter === t.key
                  ? 'bg-secondary-500 text-white shadow-card'
                  : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-subtle'
              }`}
            >
              {getTranslation(language, t.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Transactions List by Date */}
      <div className="space-y-5">
        {sortedDateKeys.length > 0 ? (
          sortedDateKeys.map((dateKey) => {
            const group = groupedTransactions[dateKey];
            return (
              <section key={dateKey} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-1.5 font-extrabold text-sm text-ink-primary">
                    <Calendar size={16} className="text-secondary-600" aria-hidden="true" />
                    <span>{formatGroupHeader(group.date)}</span>
                  </div>

                  <div className="flex items-center gap-2 font-bold text-xs">
                    {group.totalExpense > 0 && (
                      <span className="text-danger-800 bg-danger-50 px-2.5 py-1 rounded-xl border border-danger-200 flex items-center gap-0.5 tabular-nums">
                        <ArrowDownRight size={13} aria-hidden="true" />
                        ₹{group.totalExpense.toLocaleString('en-IN')}
                      </span>
                    )}
                    {group.totalIncome > 0 && (
                      <span className="text-success-800 bg-success-50 px-2.5 py-1 rounded-xl border border-success-200 flex items-center gap-0.5 tabular-nums">
                        <ArrowUpRight size={13} aria-hidden="true" />
                        ₹{group.totalIncome.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {group.items.map((txn) => (
                    <TransactionCard
                      key={txn._id || txn.offlineId}
                      transaction={txn}
                      onEdit={setEditingTransaction}
                    />
                  ))}
                </div>
              </section>
            );
          })
        ) : (
          <EmptyState
            icon={ReceiptText}
            title={getTranslation(language, 'noTransactions')}
            hint={getTranslation(language, 'noTransactionsPeriod')}
          />
        )}
      </div>

      {/* Inline Edit Modal */}
      {editingTransaction && (
        <div
          className="fixed inset-0 z-50 bg-ink-primary/70 backdrop-blur-[2px] flex flex-col justify-end sm:justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-txn-title"
        >
          <div className="relative w-full max-w-lg mx-auto bg-surface-card rounded-3xl p-6 shadow-elevated border border-surface-border">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <h3 id="edit-txn-title" className="font-extrabold text-ink-primary text-lg flex items-center gap-2">
                <Edit3 size={20} className="text-primary-500" aria-hidden="true" />
                <span>{getTranslation(language, 'manualEdit')}</span>
              </h3>
              <button
                onClick={() => setEditingTransaction(null)}
                type="button"
                aria-label={getTranslation(language, 'cancel')}
                className="min-w-[48px] min-h-[48px] rounded-2xl border border-surface-border text-ink-secondary hover:bg-surface-subtle flex items-center justify-center"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="text-sm font-bold text-ink-primary mb-1.5 block">
                  {getTranslation(language, 'amount')}
                </label>
                <input
                  type="number"
                  step="any"
                  value={editingTransaction.amount}
                  onChange={(e) =>
                    setEditingTransaction({ ...editingTransaction, amount: e.target.value })
                  }
                  className="w-full min-h-[54px] p-3.5 rounded-2xl border border-surface-strong text-2xl font-black text-ink-primary focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-bold text-ink-primary">
                    {getTranslation(language, 'date')}
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingTransaction({ ...editingTransaction, date: new Date().toISOString() })
                      }
                      className="min-h-[36px] text-xs px-3 py-1 rounded-xl font-bold bg-secondary-50 border border-secondary-200 text-secondary-800"
                    >
                      {getTranslation(language, 'today')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingTransaction({ ...editingTransaction, date: yDate.toISOString() })
                      }
                      className="min-h-[36px] text-xs px-3 py-1 rounded-xl font-bold bg-secondary-50 border border-secondary-200 text-secondary-800"
                    >
                      {getTranslation(language, 'yesterday')}
                    </button>
                  </div>
                </div>
                <input
                  type="date"
                  value={
                    editingTransaction.date
                      ? new Date(editingTransaction.date).toISOString().split('T')[0]
                      : todayStr
                  }
                  onChange={(e) => {
                    const [y, m, d] = e.target.value.split('-').map(Number);
                    const dt = new Date(editingTransaction.date || Date.now());
                    dt.setFullYear(y, m - 1, d);
                    setEditingTransaction({ ...editingTransaction, date: dt.toISOString() });
                  }}
                  className="w-full min-h-[48px] p-3 rounded-2xl bg-surface-base border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div>
                <label className="text-sm font-bold text-ink-primary mb-1.5 block">
                  {getTranslation(language, 'paymentMethod')}
                </label>
                <select
                  value={editingTransaction.paymentMethod || 'cash'}
                  onChange={(e) =>
                    setEditingTransaction({ ...editingTransaction, paymentMethod: e.target.value })
                  }
                  className="w-full min-h-[48px] p-3 rounded-2xl bg-surface-base border border-surface-strong text-base font-semibold text-ink-primary"
                >
                  <option value="cash">{getTranslation(language, 'cash')}</option>
                  <option value="upi">{getTranslation(language, 'upi')}</option>
                  <option value="bank">{getTranslation(language, 'bank')}</option>
                  <option value="card">{getTranslation(language, 'card')}</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-bold text-ink-primary mb-1.5 block">
                  {getTranslation(language, 'notes')}
                </label>
                <input
                  type="text"
                  value={editingTransaction.description || ''}
                  onChange={(e) =>
                    setEditingTransaction({ ...editingTransaction, description: e.target.value })
                  }
                  className="w-full min-h-[48px] p-3 rounded-2xl border border-surface-strong text-base font-medium text-ink-primary focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="pt-2">
                <BigButton type="submit" variant="success" icon={Check} size="xl" className="w-full">
                  {getTranslation(language, 'saveChanges')}
                </BigButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
