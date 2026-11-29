import React from 'react';
import { useSelector } from 'react-redux';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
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
    <div className={`p-4 rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50 to-brand-50 border border-brand-200/80 shadow-soft ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white flex items-center justify-center shadow-sm">
            <Volume2 size={24} className={isSpeaking ? 'animate-bounce' : ''} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
              <span>{getTranslation(language, 'listenSummary')}</span>
              <Sparkles size={14} className="text-amber-500" />
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              {summary?.transactionCount > 0
                ? `${summary.transactionCount} transactions recorded`
                : getTranslation(language, 'noTransactions')}
            </p>
          </div>
        </div>

        {/* Play / Stop Audio Toggle Button */}
        <button
          onClick={handleToggle}
          type="button"
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm shadow-sm transition-all active:scale-95 ${
            isSpeaking
              ? 'bg-rose-500 text-white animate-pulse'
              : 'bg-brand-600 text-white hover:bg-brand-700'
          }`}
        >
          {isSpeaking ? (
            <>
              <VolumeX size={18} />
              <span>{getTranslation(language, 'stopListening')}</span>
            </>
          ) : (
            <>
              <Volume2 size={18} />
              <span>Play</span>
            </>
          )}
        </button>
      </div>

      {/* Spoken subtitle card */}
      {summary?.speechSummary && (
        <div className="mt-3 pt-3 border-t border-brand-200/60 text-xs text-slate-700 italic leading-relaxed">
          &ldquo;{summary.speechSummary}&rdquo;
        </div>
      )}
    </div>
  );
}

