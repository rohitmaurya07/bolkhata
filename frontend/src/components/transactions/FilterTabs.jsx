import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Calendar, Check } from 'lucide-react';
import { setPeriodFilter } from '../../store/transactionSlice.js';
import { getTranslation } from '../../utils/i18n.js';

export default function FilterTabs({
  activePeriod,
  onChange,
  startDate,
  endDate,
  onCustomDateChange,
}) {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const storePeriod = useSelector((state) => state.transactions.period);
  const currentPeriod = activePeriod || storePeriod;

  const todayStr = new Date().toISOString().split('T')[0];
  const [localStart, setLocalStart] = useState(startDate || todayStr);
  const [localEnd, setLocalEnd] = useState(endDate || todayStr);

  const tabs = [
    { key: 'today', labelKey: 'today' },
    { key: 'yesterday', labelKey: 'yesterday' },
    { key: 'week', labelKey: 'thisWeek' },
    { key: 'month', labelKey: 'thisMonth' },
    { key: 'custom', labelKey: 'custom', icon: Calendar },
  ];

  const handleSelect = (key) => {
    if (key === 'custom') {
      if (onChange) {
        onChange('custom', localStart, localEnd);
      } else {
        dispatch(setPeriodFilter('custom'));
      }
      if (onCustomDateChange) {
        onCustomDateChange(localStart, localEnd);
      }
    } else {
      if (onChange) {
        onChange(key);
      } else {
        dispatch(setPeriodFilter(key));
      }
    }
  };

  const handleQuickPreset = (days) => {
    const end = new Date();
    const start = new Date();
    if (days === 1) {
      end.setDate(end.getDate() - 1);
      start.setDate(start.getDate() - 1);
    } else if (days > 1) {
      start.setDate(start.getDate() - (days - 1));
    }

    const sStr = start.toISOString().split('T')[0];
    const eStr = end.toISOString().split('T')[0];
    setLocalStart(sStr);
    setLocalEnd(eStr);

    if (onChange) {
      onChange('custom', sStr, eStr);
    }
    if (onCustomDateChange) {
      onCustomDateChange(sStr, eStr);
    }
  };

  const handleApplyCustom = () => {
    if (onChange) {
      onChange('custom', localStart, localEnd);
    }
    if (onCustomDateChange) {
      onCustomDateChange(localStart, localEnd);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-surface-card border border-surface-border shadow-card overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = currentPeriod === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleSelect(tab.key)}
              className={`min-h-[44px] flex-1 py-2 px-3 rounded-xl font-bold text-sm whitespace-nowrap transition-colors select-none flex items-center justify-center gap-1.5 ${
                isActive
                  ? 'bg-primary-500 text-white shadow-card'
                  : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-subtle'
              }`}
            >
              {Icon && <Icon size={15} className={isActive ? 'text-white' : 'text-secondary-600'} aria-hidden="true" />}
              <span>{getTranslation(language, tab.labelKey)}</span>
            </button>
          );
        })}
      </div>

      {currentPeriod === 'custom' && (
        <div className="p-4 rounded-2xl bg-surface-card border border-surface-border shadow-card space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-xs font-bold text-ink-secondary shrink-0">
              {getTranslation(language, 'filters')}:
            </span>
            {[
              { days: 0, label: getTranslation(language, 'today') },
              { days: 1, label: getTranslation(language, 'yesterday') },
              { days: 7, label: '7 Days' },
              { days: 30, label: '30 Days' },
            ].map((preset) => (
              <button
                key={preset.days}
                type="button"
                onClick={() => handleQuickPreset(preset.days)}
                className="min-h-[40px] px-3 py-1 rounded-xl text-xs font-bold bg-secondary-50 hover:bg-secondary-100 text-secondary-800 border border-secondary-200 shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <div>
              <label className="text-xs font-bold text-ink-secondary block mb-1">
                {getTranslation(language, 'startDate')}
              </label>
              <input
                type="date"
                value={localStart}
                onChange={(e) => {
                  setLocalStart(e.target.value);
                  if (onChange) onChange('custom', e.target.value, localEnd);
                  if (onCustomDateChange) onCustomDateChange(e.target.value, localEnd);
                }}
                className="w-full min-h-[48px] px-3 py-2 rounded-xl border border-surface-strong text-sm font-semibold text-ink-primary bg-surface-base focus:outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-secondary block mb-1">
                {getTranslation(language, 'endDate')}
              </label>
              <input
                type="date"
                value={localEnd}
                onChange={(e) => {
                  setLocalEnd(e.target.value);
                  if (onChange) onChange('custom', localStart, e.target.value);
                  if (onCustomDateChange) onCustomDateChange(localStart, e.target.value);
                }}
                className="w-full min-h-[48px] px-3 py-2 rounded-xl border border-surface-strong text-sm font-semibold text-ink-primary bg-surface-base focus:outline-none focus:border-primary-500"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyCustom}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 font-bold text-sm flex items-center justify-center gap-1.5 shadow-card"
            >
              <Check size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'apply')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
