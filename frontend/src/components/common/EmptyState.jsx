import React from 'react';

export default function EmptyState({ icon: Icon, title, hint, action }) {
  return (
    <div className="py-10 px-6 rounded-3xl bg-surface-card border border-surface-border shadow-card text-center space-y-3">
      {Icon && (
        <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-50 border border-primary-200 text-primary-600 flex items-center justify-center">
          <Icon size={28} aria-hidden="true" />
        </div>
      )}
      <p className="font-extrabold text-base text-ink-primary">{title}</p>
      {hint && <p className="text-sm text-ink-secondary max-w-xs mx-auto leading-relaxed">{hint}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
