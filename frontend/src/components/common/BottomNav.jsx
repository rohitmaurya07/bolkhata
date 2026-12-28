import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Home, ReceiptText, BarChart3, CalendarClock, Target } from 'lucide-react';
import { getTranslation } from '../../utils/i18n.js';

export default function BottomNav() {
  const language = useSelector((state) => state.auth.language) || 'hi';

  const navItems = [
    { to: '/', icon: Home, labelKey: 'home' },
    { to: '/history', icon: ReceiptText, labelKey: 'history' },
    { to: '/summary', icon: BarChart3, labelKey: 'analytics' },
    { to: '/planned', icon: CalendarClock, labelKey: 'planned' },
    { to: '/budget', icon: Target, labelKey: 'budget' },
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-30 bg-surface-card border-t border-surface-border px-2 pt-1.5 pb-safe shadow-elevated"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `min-h-[54px] flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-colors select-none border ${
                  isActive
                    ? 'text-primary-700 font-extrabold bg-primary-50 border-primary-200'
                    : 'text-ink-secondary font-semibold border-transparent hover:text-ink-primary hover:bg-surface-subtle'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 2} aria-hidden="true" />
                  <span className="text-xs mt-1 truncate max-w-full leading-tight">
                    {getTranslation(language, item.labelKey)}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
