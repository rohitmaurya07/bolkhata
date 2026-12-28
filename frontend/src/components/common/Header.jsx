import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Globe, WifiOff, Settings, RefreshCw, AlertCircle } from 'lucide-react';
import { setLanguage } from '../../store/authSlice.js';
import { getTranslation } from '../../utils/i18n.js';

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { language } = useSelector((state) => state.auth);
  const { isOnline, isSyncing, pendingSyncCount, syncError } = useSelector((state) => state.ui);

  const handleLanguageCycle = () => {
    const order = ['hi', 'pa', 'en'];
    const currentIndex = order.indexOf(language);
    const nextLang = order[(currentIndex + 1) % order.length];
    dispatch(setLanguage(nextLang));
  };

  const langLabels = {
    hi: 'हिन्दी',
    pa: 'ਪੰਜਾਬੀ',
    en: 'English',
  };

  return (
    <header className="sticky top-0 z-30 bg-surface-card/95 backdrop-blur-sm border-b border-surface-border px-4 py-2.5 shadow-card">
      <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label={getTranslation(language, 'appName')}
          className="min-h-[48px] flex items-center gap-2.5 text-left rounded-2xl pr-2 active:scale-[0.98] transition-transform"
        >
          <img
            src="/logo.png"
            alt={getTranslation(language, 'appName')}
            className="w-11 h-11 rounded-2xl object-cover border border-surface-border shadow-card shrink-0"
          />
          <div>
            <h1 className="font-black text-lg leading-tight text-ink-primary tracking-tight">
              {getTranslation(language, 'appName')}
            </h1>
            <p className="text-xs text-ink-secondary font-medium leading-tight">
              {getTranslation(language, 'tagline')}
            </p>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-2" aria-live="polite">
          {!isOnline && (
            <button
              type="button"
              onClick={() => navigate('/settings')}
              title={getTranslation(language, 'offlineStatus')}
              className="min-h-[48px] flex items-center gap-1.5 px-3 rounded-2xl bg-warning-50 border border-warning-200 text-warning-800 text-xs font-bold"
            >
              <WifiOff size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Offline</span>
              {pendingSyncCount > 0 && <span>({pendingSyncCount})</span>}
            </button>
          )}

          {isOnline && isSyncing && (
            <div className="min-h-[48px] flex items-center gap-1.5 px-3 rounded-2xl bg-secondary-50 border border-secondary-200 text-secondary-700 text-xs font-bold">
              <RefreshCw size={15} className="animate-spin" aria-hidden="true" />
              <span className="hidden sm:inline">{getTranslation(language, 'syncing')}</span>
            </div>
          )}

          {isOnline && !isSyncing && syncError && (
            <button
              type="button"
              onClick={() => navigate('/settings')}
              aria-label={getTranslation(language, 'syncFailed')}
              className="min-h-[48px] flex items-center gap-1 px-2.5 rounded-2xl bg-danger-50 border border-danger-200 text-danger-700 text-xs font-bold"
            >
              <AlertCircle size={16} aria-hidden="true" />
            </button>
          )}

          {/* Language Switcher Pill */}
          <button
            onClick={handleLanguageCycle}
            type="button"
            aria-label={`${getTranslation(language, 'language')}: ${langLabels[language] || 'हिन्दी'}`}
            className="min-h-[48px] flex items-center gap-1.5 px-3.5 rounded-2xl bg-secondary-50 border border-secondary-200 hover:border-secondary-500 text-secondary-800 text-sm font-bold active:scale-95 transition-all"
          >
            <Globe size={18} className="text-secondary-600 shrink-0" aria-hidden="true" />
            <span>{langLabels[language] || 'हिन्दी'}</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={() => navigate('/settings')}
            type="button"
            aria-label={getTranslation(language, 'settings')}
            className="min-w-[48px] min-h-[48px] rounded-2xl bg-surface-card border border-surface-border text-ink-primary flex items-center justify-center hover:border-primary-500 active:scale-95 transition-all shadow-card"
          >
            <Settings size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
