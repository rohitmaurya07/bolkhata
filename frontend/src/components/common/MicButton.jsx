import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Mic } from 'lucide-react';
import { openVoiceModal } from '../../store/uiSlice.js';
import { getTranslation } from '../../utils/i18n.js';

export default function MicButton() {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.auth.language) || 'hi';

  const handleClick = () => {
    dispatch(openVoiceModal());
  };

  return (
    <div className="flex flex-col items-center justify-center py-5 px-5 rounded-3xl bg-surface-card border border-surface-border shadow-card select-none">
      {/* Soft orange circular background around the microphone */}
      <div className="relative flex items-center justify-center w-36 h-36 rounded-full bg-primary-50 border border-primary-200 my-1">
        {/* Pulsing halo */}
        <div className="absolute w-32 h-32 rounded-full bg-primary-300/50 animate-mic-pulse pointer-events-none" />

        {/* Large Warm Orange Microphone Button */}
        <button
          onClick={handleClick}
          type="button"
          aria-label={getTranslation(language, 'tapToSpeak')}
          className="relative w-24 h-24 rounded-full bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center shadow-mic active:scale-95 transition-all duration-150 border-4 border-white cursor-pointer"
        >
          <Mic size={42} strokeWidth={2.3} aria-hidden="true" />
        </button>
      </div>

      {/* Primary Action Label */}
      <p className="mt-3 text-xl font-black text-ink-primary text-center tracking-tight">
        {getTranslation(language, 'tapToSpeak')}
      </p>

      {/* Clear Everyday Example */}
      <p className="mt-1.5 text-sm text-ink-secondary text-center font-medium px-3 py-1 rounded-xl bg-surface-subtle border border-surface-border">
        {getTranslation(language, 'voicePromptExample')}
      </p>
    </div>
  );
}
