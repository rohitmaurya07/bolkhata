import React from 'react';

const PICTURE_MAP = {
  groceries: { emoji: '🥬', label: 'Groceries' },
  travel: { emoji: '⛽', label: 'Travel' },
  food: { emoji: '🍛', label: 'Food' },
  bills: { emoji: '💡', label: 'Bills' },
  health: { emoji: '💊', label: 'Health' },
  shopping: { emoji: '👕', label: 'Shopping' },
  salary: { emoji: '💵', label: 'Salary' },
  business: { emoji: '🏪', label: 'Business' },
  other: { emoji: '📦', label: 'Other' },
};

const COLOR_MAP = {
  groceries: 'bg-emerald-100 border-emerald-300',
  travel: 'bg-amber-100 border-amber-300',
  food: 'bg-rose-100 border-rose-300',
  bills: 'bg-purple-100 border-purple-300',
  health: 'bg-pink-100 border-pink-300',
  shopping: 'bg-blue-100 border-blue-300',
  salary: 'bg-teal-100 border-teal-300',
  business: 'bg-green-100 border-green-300',
  other: 'bg-slate-100 border-slate-300',
};

export default function CategoryIcon({ category = 'other', size = 'md', className = '' }) {
  const picture = PICTURE_MAP[category] || PICTURE_MAP.other;
  const colorClass = COLOR_MAP[category] || COLOR_MAP.other;

  const sizeClasses = {
    sm: 'w-9 h-9 rounded-xl text-lg',
    md: 'w-14 h-14 rounded-2xl text-3xl',
    lg: 'w-20 h-20 rounded-3xl text-5xl',
  };

  return (
    <div
      role="img"
      aria-label={picture.label}
      className={`flex items-center justify-center border shadow-sm select-none leading-none ${sizeClasses[size] || sizeClasses.md} ${colorClass} ${className}`}
    >
      <span aria-hidden="true">{picture.emoji}</span>
    </div>
  );
}

