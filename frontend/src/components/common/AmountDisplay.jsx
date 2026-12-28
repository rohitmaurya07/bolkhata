import React from 'react';

export default function AmountDisplay({
  amount = 0,
  type = 'neutral',
  currencySymbol = '₹',
  size = 'md',
  showSign = false,
  className = '',
}) {
  const numericAmount = Number(amount) || 0;
  const formatted = Math.abs(numericAmount).toLocaleString('en-IN');

  const sizeClasses = {
    sm: 'text-base font-bold',
    md: 'text-xl font-extrabold',
    lg: 'text-3xl font-black tracking-tight',
    xl: 'text-4xl font-black tracking-tight',
  };

  const typeClasses = {
    expense: 'text-expense-700',
    income: 'text-income-700',
    neutral: 'text-ink-primary',
    balance: numericAmount >= 0 ? 'text-income-700' : 'text-expense-700',
  };

  const sign = showSign
    ? type === 'expense'
      ? '-'
      : type === 'income'
      ? '+'
      : numericAmount < 0
      ? '-'
      : ''
    : '';

  return (
    <span
      className={`inline-flex items-baseline font-sans tabular-nums ${sizeClasses[size] || sizeClasses.md} ${typeClasses[type] || typeClasses.neutral} ${className}`}
    >
      {sign && <span className="mr-0.5">{sign}</span>}
      <span className="text-[0.85em] font-bold mr-0.5">{currencySymbol}</span>
      {formatted}
    </span>
  );
}
