import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Globe,
  Volume2,
  Download,
  FileText,
  User,
  LogOut,
  LogIn,
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { setLanguage, logoutUser, updateUserProfile } from '../store/authSlice.js';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import { useOfflineSync } from '../hooks/useOfflineSync.js';
import BigButton from '../components/common/BigButton.jsx';
import { getTranslation } from '../utils/i18n.js';
import { api } from '../api/client.js';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { language, user, isAuthenticated } = useSelector((state) => state.auth);
  const { isOnline, isSyncing, pendingSyncCount, lastSyncedAt, syncError } = useSelector((state) => state.ui);
  const { speak } = useSpeechSynthesis();
  const { syncNow } = useOfflineSync();

  const languages = [
    { code: 'hi', label: 'हिन्दी', desc: 'Hindi' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ', desc: 'Punjabi' },
    { code: 'en', label: 'English', desc: 'English' },
  ];

  const handleLanguageChange = (code) => {
    dispatch(setLanguage(code));
    if (isAuthenticated) {
      dispatch(updateUserProfile({ preferredLanguage: code }));
    }
    const welcome =
      code === 'hi'
        ? 'भाषा हिन्दी सेट कर दी गई है।'
        : code === 'pa'
        ? 'ਭਾਸ਼ਾ ਪੰਜਾਬੀ ਸੈੱਟ ਕੀਤੀ ਗਈ ਹੈ।'
        : 'Language set to English.';
    speak(welcome, code);
  };

  const handleSpeedChange = (speed) => {
    dispatch(updateUserProfile({ voiceSpeed: speed }));
    speak(getTranslation(language, 'voiceSpeedTest'), language);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="pb-28 pt-4 px-4 space-y-5">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-black text-ink-primary">
          {getTranslation(language, 'settings')}
        </h2>
        <p className="text-sm text-ink-secondary font-medium">
          {getTranslation(language, 'settingsSubtitle')}
        </p>
      </div>

      {/* Language Section */}
      <section className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-3">
        <h3 className="text-sm font-extrabold text-ink-primary flex items-center gap-2">
          <Globe size={18} className="text-primary-500" aria-hidden="true" />
          <span>{getTranslation(language, 'language')}</span>
        </h3>

        <div className="grid grid-cols-3 gap-2.5">
          {languages.map((item) => {
            const isSelected = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLanguageChange(item.code)}
                className={`min-h-[68px] flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-primary-50 border-primary-500 text-primary-900 font-bold shadow-card'
                    : 'bg-surface-base border-surface-border text-ink-primary hover:border-surface-strong font-medium'
                }`}
              >
                <span className="text-base font-extrabold">{item.label}</span>
                <span className="text-xs text-ink-secondary mt-0.5">{item.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Voice Speed Setting */}
      <section className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-3">
        <h3 className="text-sm font-extrabold text-ink-primary flex items-center gap-2">
          <Volume2 size={18} className="text-secondary-500" aria-hidden="true" />
          <span>{getTranslation(language, 'voiceSpeed')}</span>
        </h3>

        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: getTranslation(language, 'speedSlow'), speed: 0.8 },
            { label: getTranslation(language, 'speedNormal'), speed: 1.0 },
            { label: getTranslation(language, 'speedFast'), speed: 1.2 },
          ].map((item) => {
            const currentSpeed = user?.voiceSpeed || 1.0;
            const isSelected = Math.abs(currentSpeed - item.speed) < 0.05;
            return (
              <button
                key={item.speed}
                type="button"
                onClick={() => handleSpeedChange(item.speed)}
                className={`min-h-[52px] py-2.5 px-2 rounded-2xl border text-xs sm:text-sm font-bold transition-all active:scale-95 shadow-card ${
                  isSelected
                    ? 'bg-secondary-500 text-white border-secondary-600'
                    : 'bg-surface-base border-surface-border text-ink-primary hover:border-surface-strong'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Export Records */}
      <section className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-3">
        <h3 className="text-sm font-extrabold text-ink-primary flex items-center gap-2">
          <Download size={18} className="text-primary-500" aria-hidden="true" />
          <span>{getTranslation(language, 'exportData')}</span>
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <a
            href={api.getCSVUrl()}
            download
            className="min-h-[52px] flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-surface-base border border-surface-border hover:border-primary-500 text-ink-primary text-sm font-bold shadow-card"
          >
            <Download size={18} className="text-primary-500" aria-hidden="true" />
            <span>{getTranslation(language, 'downloadCSV')}</span>
          </a>

          <a
            href={api.getPDFUrl()}
            target="_blank"
            rel="noreferrer"
            className="min-h-[52px] flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-secondary-50 border border-secondary-200 hover:border-secondary-500 text-secondary-800 text-sm font-bold shadow-card"
          >
            <FileText size={18} className="text-secondary-600" aria-hidden="true" />
            <span>{getTranslation(language, 'downloadPDF')}</span>
          </a>
        </div>
      </section>

      {/* Cloud Backup & Offline Status */}
      <section className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-ink-primary font-bold text-sm">
            {isOnline ? (
              <Wifi size={18} className="text-success-600" aria-hidden="true" />
            ) : (
              <WifiOff size={18} className="text-danger-600" aria-hidden="true" />
            )}
            <span>
              {isOnline
                ? getTranslation(language, 'onlineStatus')
                : getTranslation(language, 'offlineStatus')}
            </span>
          </div>

          {isOnline && isAuthenticated && (
            <button
              onClick={syncNow}
              disabled={isSyncing}
              type="button"
              className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-secondary-50 border border-secondary-200 hover:bg-secondary-100 disabled:opacity-60 text-secondary-800 text-xs font-bold"
            >
              <RefreshCw size={15} className={isSyncing ? 'animate-spin' : ''} aria-hidden="true" />
              <span>{isSyncing ? getTranslation(language, 'syncing') : getTranslation(language, 'syncNow')}</span>
            </button>
          )}
        </div>

        <div
          className="flex items-center justify-between gap-2 px-3.5 py-3 rounded-2xl bg-surface-base border border-surface-border text-sm"
          aria-live="polite"
        >
          {isSyncing ? (
            <div className="flex items-center gap-2 text-secondary-700 font-bold">
              <RefreshCw size={16} className="animate-spin" aria-hidden="true" />
              <span>{getTranslation(language, 'syncing')}</span>
            </div>
          ) : !isAuthenticated ? (
            <div className="flex items-center gap-2 text-ink-secondary font-semibold">
              <Clock size={16} className="text-ink-muted" aria-hidden="true" />
              <span>{getTranslation(language, 'loginToSync')}</span>
            </div>
          ) : syncError ? (
            <div className="flex items-center gap-2 text-danger-700 font-bold">
              <AlertCircle size={16} aria-hidden="true" />
              <span>
                {getTranslation(language, 'syncFailed')}: {syncError}
              </span>
            </div>
          ) : pendingSyncCount > 0 ? (
            <div className="flex items-center gap-2 text-warning-800 font-bold">
              <Clock size={16} aria-hidden="true" />
              <span>
                {pendingSyncCount} {getTranslation(language, 'pendingSync')}
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full gap-2">
              <div className="flex items-center gap-2 text-success-700 font-bold">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{lastSyncedAt ? getTranslation(language, 'synced') : getTranslation(language, 'readyToSync')}</span>
              </div>
              {lastSyncedAt && (
                <span className="text-xs text-ink-secondary font-medium">
                  {getTranslation(language, 'lastSynced')}:{' '}
                  {new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          )}
        </div>

        <p className="text-xs text-ink-secondary leading-relaxed">
          {getTranslation(language, 'offlineInfo')}
        </p>
      </section>

      {/* User Account / Auth Section */}
      <section className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-3">
        {isAuthenticated ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-200 text-primary-700 flex items-center justify-center font-bold shrink-0">
                <User size={22} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-ink-primary text-base truncate">{user?.name}</p>
                <p className="text-sm text-ink-secondary truncate">{user?.identifier}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              type="button"
              className="min-h-[48px] flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-danger-50 border border-danger-200 text-danger-700 hover:bg-danger-100 text-sm font-bold shrink-0"
            >
              <LogOut size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'logout')}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3 text-center">
            <p className="text-base font-bold text-ink-primary">
              {getTranslation(language, 'backupTitle')}
            </p>
            <BigButton
              onClick={() => navigate('/login')}
              variant="primary"
              icon={LogIn}
              size="lg"
              className="w-full"
            >
              {getTranslation(language, 'login')} / {getTranslation(language, 'register')}
            </BigButton>
          </div>
        )}
      </section>
    </div>
  );
}
