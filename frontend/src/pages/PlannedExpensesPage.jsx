import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, CalendarClock, X, Check } from 'lucide-react';
import { fetchPlannedExpenses, addPlannedExpense, setPlannedFilter } from '../store/plannedSlice.js';
import PlannedExpenseCard from '../components/planned/PlannedExpenseCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import BigButton from '../components/common/BigButton.jsx';
import { getTranslation } from '../utils/i18n.js';

export default function PlannedExpensesPage() {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { items, filter } = useSelector((state) => state.planned);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category] = useState('bills');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');

  useEffect(() => {
    dispatch(fetchPlannedExpenses(filter));
  }, [dispatch, filter]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    await dispatch(
      addPlannedExpense({
        title: title.trim(),
        amount: Number(amount),
        category,
        dueDate: new Date(dueDate).toISOString(),
        notes: notes.trim(),
        paymentMethod: 'cash',
      })
    );

    setTitle('');
    setAmount('');
    setNotes('');
    setIsAddModalOpen(false);
  };

  const filteredItems = items.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  return (
    <div className="pb-28 pt-4 px-4 space-y-5">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-black text-ink-primary">
            {getTranslation(language, 'planned')}
          </h2>
          <p className="text-sm text-ink-secondary font-medium">
            {getTranslation(language, 'plannedSubtitle')}
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          type="button"
          className="min-h-[48px] flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold shadow-card active:scale-95 transition-all shrink-0"
        >
          <Plus size={18} aria-hidden="true" />
          <span>{getTranslation(language, 'addPlanned')}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-surface-card border border-surface-border shadow-card">
        {['pending', 'paid', 'all'].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => dispatch(setPlannedFilter(f))}
            className={`min-h-[44px] py-2 text-sm font-bold rounded-xl transition-colors ${
              filter === f
                ? 'bg-secondary-500 text-white shadow-card'
                : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-subtle'
            }`}
          >
            {f === 'pending'
              ? getTranslation(language, 'pending')
              : f === 'paid'
              ? getTranslation(language, 'paid')
              : getTranslation(language, 'all')}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => <PlannedExpenseCard key={item._id} item={item} />)
        ) : (
          <EmptyState
            icon={CalendarClock}
            title={getTranslation(language, 'noPlannedBills')}
            hint={getTranslation(language, 'noPlannedBillsHint')}
          />
        )}
      </div>

      {/* Add Planned Bill Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink-primary/70 backdrop-blur-[2px] flex flex-col justify-end sm:justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-bill-title"
        >
          <div className="relative w-full max-w-lg mx-auto bg-surface-card rounded-3xl p-6 shadow-elevated border border-surface-border">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <h3 id="add-bill-title" className="font-extrabold text-ink-primary text-lg">
                {getTranslation(language, 'addPlanned')}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                type="button"
                aria-label={getTranslation(language, 'cancel')}
                className="min-w-[48px] min-h-[48px] rounded-2xl border border-surface-border text-ink-secondary hover:bg-surface-subtle flex items-center justify-center"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="bill-title" className="text-sm font-bold text-ink-primary mb-1.5 block">
                  {getTranslation(language, 'billTitle')}
                </label>
                <input
                  id="bill-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={getTranslation(language, 'billTitlePlaceholder')}
                  required
                  className="w-full min-h-[48px] p-3.5 rounded-2xl border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label htmlFor="bill-amount" className="text-sm font-bold text-ink-primary mb-1.5 block">
                  {getTranslation(language, 'amount')}
                </label>
                <input
                  id="bill-amount"
                  type="number"
                  min="1"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="₹ 1000"
                  required
                  className="w-full min-h-[54px] p-3.5 rounded-2xl border border-surface-strong text-2xl font-black text-ink-primary focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label htmlFor="bill-date" className="text-sm font-bold text-ink-primary mb-1.5 block">
                  {getTranslation(language, 'dueDate')}
                </label>
                <input
                  id="bill-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="w-full min-h-[48px] p-3 rounded-2xl border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label htmlFor="bill-notes" className="text-sm font-bold text-ink-primary mb-1.5 block">
                  {getTranslation(language, 'notes')}
                </label>
                <input
                  id="bill-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full min-h-[48px] p-3 rounded-2xl border border-surface-strong text-base font-medium text-ink-primary focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="pt-2">
                <BigButton type="submit" variant="success" icon={Check} size="xl" className="w-full">
                  {getTranslation(language, 'confirmSave')}
                </BigButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
