import React from 'react';
import { useSelector } from 'react-redux';
import { Volume2, VolumeX } from 'lucide-react';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js';
import { getTranslation } from '../../utils/i18n.js';

export default function AudioSummaryPlayer({ period = 'today', className = '' }) {
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { summary, items: transactions } = useSelector((state) => state.transactions);
  const { speak, stop, isSpeaking } = useSpeechSynthesis();

  const buildFallbackSpeech = () => {
    const todayStr = new Date().toDateString();
    const todayItems = (transactions || []).filter((t) => {
      if (period !== 'today') return true;
      return new Date(t.date || t.createdAt).toDateString() === todayStr;
    });

    if (todayItems.length === 0) {
      return getTranslation(language, 'noTransactions');
    }

    const totalExpense = Math.round(
      todayItems
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
    );
    const totalIncome = Math.round(
      todayItems
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
    );
    const listText = todayItems
      .map((t) => {
        const label = t.description?.trim() || t.categoryName || getTranslation(language, 'categories', t.category || 'other');
        const amt = Math.round(Number(t.amount) || 0);
        if (language === 'hi') {
          return `${amt} रुपये ${t.type === 'income' ? 'आमदनी' : 'खर्च'} ${label}`;
        }
        if (language === 'pa') {
          return `${amt} ਰੁਪਏ ${t.type === 'income' ? 'ਆਮਦਨ' : 'ਖਰਚ'} ${label}`;
        }
        return `${t.type === 'income' ? 'received from' : 'spent on'} ${label} ₹${amt}`;
      })
      .join(', ');

    if (language === 'hi') {
      return `आज आपने ${totalExpense} रुपये खर्च किए${totalIncome > 0 ? ` और ${totalIncome} रुपये की आमदनी हुई` : ''}। आज के सभी लेनदेन: ${listText}।`;
    }
    if (language === 'pa') {
      return `ਅੱਜ ਤੁਸੀਂ ${totalExpense} ਰੁਪਏ ਖਰਚ ਕੀਤੇ${totalIncome > 0 ? ` ਅਤੇ ${totalIncome} ਰੁਪਏ ਕਮਾਏ` : ''}। ਅੱਜ ਦੇ ਸਾਰੇ ਲੈਣ-ਦੇਣ: ${listText}।`;
    }
    return `Today, you spent ₹${totalExpense}${totalIncome > 0 ? ` and received ₹${totalIncome}` : ''}. All transactions: ${listText}.`;
  };

  const spokenText = summary?.speechSummary || buildFallbackSpeech();

  const handleToggle = () => {
    if (isSpeaking) {
      stop();
    } else if (spokenText) {
      speak(spokenText, language);
    }
  };

  return (
    <div className={`p-4 rounded-2xl bg-secondary-50 border border-secondary-200 shadow-card ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-secondary-500 text-white flex items-center justify-center shrink-0 shadow-card">
            <Volume2 size={24} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-ink-primary text-base leading-snug">
              {getTranslation(language, 'listenSummary')}
            </h3>
            <p className="text-sm text-secondary-700 font-semibold truncate">
              {summary?.transactionCount > 0
                ? `${summary.transactionCount} ${getTranslation(language, 'transactionsRecorded')}`
                : getTranslation(language, 'noTransactions')}
            </p>
          </div>
        </div>

        <button
          onClick={handleToggle}
          type="button"
          aria-label={isSpeaking ? getTranslation(language, 'stopListening') : getTranslation(language, 'listenSummary')}
          className={`min-h-[48px] px-4 py-2.5 rounded-2xl font-bold text-sm flex items-center gap-2 shrink-0 transition-colors shadow-card ${
            isSpeaking
              ? 'bg-danger-600 text-white hover:bg-danger-700'
              : 'bg-secondary-500 text-white hover:bg-secondary-600'
          }`}
        >
          {isSpeaking ? (
            <>
              <VolumeX size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'stopListening')}</span>
            </>
          ) : (
            <>
              <Volume2 size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'play')}</span>
            </>
          )}
        </button>
      </div>

      {summary?.speechSummary && (
        <p className="mt-3 pt-3 border-t border-secondary-200 text-sm text-ink-primary leading-relaxed" aria-live="polite">
          &ldquo;{summary.speechSummary}&rdquo;
        </p>
      )}
    </div>
  );
}
