import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Mic, Square, X, ArrowRight, Keyboard, Loader2 } from 'lucide-react';
import { closeVoiceModal } from '../../store/uiSlice.js';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { getTranslation } from '../../utils/i18n.js';

export default function VoiceOverlay() {
  const dispatch = useDispatch();
  const isOpen = useSelector((state) => state.ui.isVoiceModalOpen);
  const language = useSelector((state) => state.auth.language) || 'hi';

  const {
    isListening,
    transcript,
    isParsing,
    errorMessage,
    startListening,
    stopListening,
    processVoiceText,
  } = useSpeechRecognition();

  const [manualText, setManualText] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowManualInput(false);
      setManualText('');
      startListening();
    } else {
      stopListening();
    }
  }, [isOpen, startListening, stopListening]);

  if (!isOpen) return null;

  const quickSamples =
    language === 'pa'
      ? [
          { label: '200 ਰੁਪਏ ਸਬਜ਼ੀ', text: 'Aaj 200 rupaye sabzi pe kharch kiye' },
          { label: '500 ਪੈਟਰੋਲ', text: '500 rupees petrol' },
          { label: '5000 ਤਨਖਾਹ', text: 'Received 5000 rupees salary' },
        ]
      : language === 'en'
      ? [
          { label: '50 rupees vegetables', text: 'Spent 50 rupees on vegetables' },
          { label: '200 petrol', text: '200 rupees petrol' },
          { label: '5000 salary received', text: 'Received 5000 rupees salary' },
        ]
      : [
          { label: '50 रुपये सब्ज़ी', text: 'Aaj 50 rupaye sabzi pe kharch kiye' },
          { label: '200 पेट्रोल', text: '200 rupees petrol' },
          { label: '5000 वेतन मिला', text: 'Received 5000 rupees salary' },
        ];

  const handleSampleClick = (text) => {
    stopListening();
    processVoiceText(text);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualText.trim()) {
      processVoiceText(manualText.trim());
    }
  };

  const handleClose = () => {
    stopListening();
    dispatch(closeVoiceModal());
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-primary/70 backdrop-blur-[2px] flex flex-col justify-end sm:justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
    >
      <div className="relative w-full max-w-lg mx-auto bg-surface-base rounded-3xl p-6 shadow-elevated border border-surface-border flex flex-col items-center">
        {/* Close button */}
        <button
          onClick={handleClose}
          type="button"
          aria-label={getTranslation(language, 'cancel')}
          className="absolute top-4 right-4 min-w-[48px] min-h-[48px] rounded-2xl bg-surface-card border border-surface-border text-ink-primary hover:bg-surface-subtle flex items-center justify-center transition-colors"
        >
          <X size={22} />
        </button>

        {/* Status Pill & Title */}
        <div className="mt-1 flex flex-col items-center">
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold border mb-2 ${
              isListening
                ? 'bg-danger-50 border-danger-200 text-danger-700'
                : isParsing
                ? 'bg-secondary-50 border-secondary-200 text-secondary-700'
                : 'bg-primary-50 border-primary-200 text-primary-700'
            }`}
          >
            {isListening
              ? getTranslation(language, 'listening')
              : isParsing
              ? getTranslation(language, 'analyzingVoice')
              : getTranslation(language, 'tapToSpeak')}
          </span>
          <h2 id="voice-modal-title" className="sr-only">
            {getTranslation(language, 'tapToSpeak')}
          </h2>
        </div>

        {/* Big Pulsing Mic Button */}
        <div className="relative my-5 flex flex-col items-center justify-center">
          <div
            className={`w-36 h-36 rounded-full border flex items-center justify-center transition-colors ${
              isListening
                ? 'bg-danger-50 border-danger-200'
                : isParsing
                ? 'bg-secondary-50 border-secondary-200'
                : 'bg-primary-50 border-primary-200'
            }`}
          >
            {isListening && (
              <div className="absolute w-32 h-32 rounded-full bg-danger-200 animate-recording-pulse pointer-events-none" />
            )}

            <button
              onClick={isListening ? stopListening : startListening}
              type="button"
              aria-label={isListening ? getTranslation(language, 'stopListening') : getTranslation(language, 'tapToSpeak')}
              className={`relative w-24 h-24 rounded-full flex items-center justify-center active:scale-95 transition-all border-4 border-white cursor-pointer ${
                isListening
                  ? 'bg-danger-600 text-white shadow-mic-active'
                  : isParsing
                  ? 'bg-secondary-500 text-white shadow-card'
                  : 'bg-primary-500 text-white shadow-mic'
              }`}
            >
              {isListening ? (
                <Square size={32} fill="currentColor" aria-hidden="true" />
              ) : isParsing ? (
                <Loader2 size={38} className="animate-spin" aria-hidden="true" />
              ) : (
                <Mic size={42} aria-hidden="true" />
              )}
            </button>
          </div>

          <span className="mt-3 text-sm font-bold text-ink-secondary">
            {isListening ? getTranslation(language, 'stopListening') : getTranslation(language, 'tapToSpeak')}
          </span>
        </div>

        {/* Live Transcript / Feedback Box */}
        <div
          className={`w-full min-h-[76px] p-4 rounded-2xl border text-center flex items-center justify-center ${
            errorMessage
              ? 'bg-danger-50 border-danger-200'
              : isParsing
              ? 'bg-secondary-50 border-secondary-200'
              : 'bg-surface-card border-surface-border'
          }`}
          aria-live="polite"
        >
          {isParsing ? (
            <div className="flex items-center gap-2.5 text-secondary-700 font-bold text-base">
              <Loader2 className="animate-spin" size={20} aria-hidden="true" />
              <span>{getTranslation(language, 'analyzingVoice')}</span>
            </div>
          ) : transcript ? (
            <p className="text-lg font-bold text-ink-primary">
              &ldquo;{transcript}&rdquo;
            </p>
          ) : errorMessage ? (
            <p className="text-sm font-bold text-danger-700">
              {errorMessage}
            </p>
          ) : (
            <p className="text-sm text-ink-secondary font-medium">
              {getTranslation(language, 'voicePromptExample')}
            </p>
          )}
        </div>

        {/* Quick Sample Voice Command Pills */}
        <div className="w-full mt-5">
          <p className="text-xs font-bold text-ink-secondary mb-2 text-center">
            {getTranslation(language, 'voiceTapExample')}
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {quickSamples.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSampleClick(sample.text)}
                className="min-h-[48px] px-4 py-2 rounded-2xl bg-surface-card border border-surface-border text-sm font-bold text-ink-primary hover:border-primary-500 hover:bg-primary-50 hover:text-primary-700 active:scale-95 transition-all shadow-card"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fallback to Manual Text typing */}
        <div className="w-full mt-5 pt-4 border-t border-surface-border flex flex-col items-center">
          {!showManualInput ? (
            <button
              onClick={() => {
                stopListening();
                setShowManualInput(true);
              }}
              type="button"
              className="min-h-[48px] px-4 rounded-2xl flex items-center gap-2 text-sm font-bold text-secondary-700 hover:bg-secondary-50 transition-colors"
            >
              <Keyboard size={18} aria-hidden="true" />
              <span>{getTranslation(language, 'typeManually')}</span>
            </button>
          ) : (
            <form onSubmit={handleManualSubmit} className="w-full flex gap-2">
              <input
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder={getTranslation(language, 'typeCommandPlaceholder')}
                autoFocus
                className="flex-1 min-h-[48px] px-4 py-2.5 text-base font-medium rounded-2xl border border-surface-strong bg-surface-card text-ink-primary focus:outline-none focus:border-primary-500"
              />
              <button
                type="submit"
                disabled={!manualText.trim()}
                aria-label={getTranslation(language, 'next')}
                className="min-w-[52px] min-h-[48px] px-4 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl font-bold disabled:opacity-50 flex items-center justify-center shadow-card"
              >
                <ArrowRight size={20} />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
