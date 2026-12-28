import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, FileText, ArrowDownRight, ArrowUpRight, PieChart as PieChartIcon } from 'lucide-react';
import { fetchSummary } from '../store/transactionSlice.js';
import FilterTabs from '../components/transactions/FilterTabs.jsx';
import AudioSummaryPlayer from '../components/common/AudioSummaryPlayer.jsx';
import AmountDisplay from '../components/common/AmountDisplay.jsx';
import CategoryIcon from '../components/common/CategoryIcon.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { getTranslation } from '../utils/i18n.js';
import { api } from '../api/client.js';

const CATEGORY_BAR_COLORS = {
  groceries: 'bg-success-600',
  food: 'bg-primary-500',
  travel: 'bg-sky-500',
  shopping: 'bg-purple-500',
  health: 'bg-emerald-600',
  bills: 'bg-accent-600',
  salary: 'bg-secondary-500',
  business: 'bg-indigo-500',
  other: 'bg-ink-secondary',
};

export default function SummaryPage() {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { summary } = useSelector((state) => state.transactions);

  const todayStr = new Date().toISOString().split('T')[0];
  const [activePeriod, setActivePeriod] = useState('week');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);

  useEffect(() => {
    if (activePeriod === 'custom') {
      dispatch(fetchSummary({ period: 'custom', language, startDate, endDate }));
    } else {
      dispatch(fetchSummary({ period: activePeriod, language }));
    }
  }, [dispatch, activePeriod, language, startDate, endDate]);

  const handlePeriodChange = (newPeriod, newStart, newEnd) => {
    setActivePeriod(newPeriod);
    if (newStart) setStartDate(newStart);
    if (newEnd) setEndDate(newEnd);
  };

  const breakdownData = (summary.categoryBreakdown || []).map((cat) => ({
    name: cat.name || getTranslation(language, 'categories', cat.category || 'other'),
    value: Number(cat.amount) || 0,
    category: cat.category || 'other',
    barColor: CATEGORY_BAR_COLORS[cat.category] || CATEGORY_BAR_COLORS.other,
  }));

  return (
    <div className="pb-28 pt-4 px-4 space-y-5">
      {/* Page Title & Export */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-2xl font-black text-ink-primary">
          {getTranslation(language, 'analytics')}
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

      {/* Filter Tabs */}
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

      {/* Audio Summary Player */}
      <AudioSummaryPlayer period={activePeriod} />

      {/* Simple Financial Totals */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-danger-50 border border-danger-200 shadow-card">
          <span className="text-xs font-bold text-danger-800 flex items-center gap-1">
            <ArrowDownRight size={15} aria-hidden="true" />
            {getTranslation(language, 'totalExpense')}
          </span>
          <AmountDisplay
            amount={summary.totalExpense}
            type="expense"
            size="lg"
            className="mt-1"
          />
        </div>

        <div className="p-4 rounded-2xl bg-success-50 border border-success-200 shadow-card">
          <span className="text-xs font-bold text-success-800 flex items-center gap-1">
            <ArrowUpRight size={15} aria-hidden="true" />
            {getTranslation(language, 'totalIncome')}
          </span>
          <AmountDisplay
            amount={summary.totalIncome}
            type="income"
            size="lg"
            className="mt-1"
          />
        </div>
      </div>

      {/* Clear Visual Category Breakdown Bars */}
      <section className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-4">
        <h3 className="font-extrabold text-lg text-ink-primary">
          {getTranslation(language, 'categoryBreakdown')}
        </h3>

        {breakdownData.length > 0 ? (
          <div className="space-y-4">
            {breakdownData.map((item) => {
              const pct =
                summary.totalExpense > 0
                  ? Math.round((item.value / summary.totalExpense) * 100)
                  : 0;

              return (
                <div key={item.category} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <CategoryIcon category={item.category} size="sm" />
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-ink-primary truncate">{item.name}</p>
                        <p className="text-xs text-ink-secondary font-semibold">{pct}%</p>
                      </div>
                    </div>

                    <AmountDisplay amount={item.value} type="neutral" size="sm" />
                  </div>

                  <div className="w-full h-3 rounded-full bg-surface-subtle border border-surface-border overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                      style={{ width: `${Math.max(4, Math.min(100, pct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={PieChartIcon}
            title={getTranslation(language, 'noDataForPeriod')}
          />
        )}
      </section>
    </div>
  );
}
