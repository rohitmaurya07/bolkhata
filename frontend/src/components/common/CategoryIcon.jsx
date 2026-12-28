import React from 'react';
import { useSelector } from 'react-redux';
import { getTranslation } from '../../utils/i18n.js';

const PICTURE_MAP = {
  groceries: '🥬',
  travel: '⛽',
  food: '🍛',
  bills: '💡',
  health: '💊',
  shopping: '👕',
  salary: '💵',
  business: '🏪',
  other: '📦',
};

const COLOR_MAP = {
  groceries: 'bg-success-50 border-success-200',
  food: 'bg-primary-50 border-primary-200',
  travel: 'bg-sky-50 border-sky-200',
  shopping: 'bg-purple-50 border-purple-200',
  health: 'bg-emerald-50 border-emerald-200',
  bills: 'bg-accent-50 border-accent-200',
  salary: 'bg-secondary-50 border-secondary-200',
  business: 'bg-indigo-50 border-indigo-200',
  other: 'bg-surface-subtle border-surface-border',
};

export default function CategoryIcon({ category = 'other', size = 'md', className = '' }) {
  const language = useSelector((state) => state.auth.language) || 'hi';
  const emoji = PICTURE_MAP[category] || PICTURE_MAP.other;
  const colorClass = COLOR_MAP[category] || COLOR_MAP.other;
  const label = getTranslation(language, 'categories', category || 'other');

  const sizeClasses = {
    sm: 'w-10 h-10 rounded-xl text-xl',
    md: 'w-12 h-12 rounded-2xl text-2xl',
    lg: 'w-16 h-16 rounded-2xl text-4xl',
  };

  return (
    <div
      role="img"
      aria-label={label}
      className={`flex items-center justify-center border select-none leading-none shrink-0 ${sizeClasses[size] || sizeClasses.md} ${colorClass} ${className}`}
    >
      <span aria-hidden="true">{emoji}</span>
    </div>
  );
}
