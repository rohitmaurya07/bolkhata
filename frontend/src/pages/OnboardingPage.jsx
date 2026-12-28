import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Mic } from 'lucide-react';
import { setLanguage } from '../store/authSlice.js';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import BigButton from '../components/common/BigButton.jsx';
import { getTranslation } from '../utils/i18n.js';

export default function OnboardingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { speak } = useSpeechSynthesis();

  const [step, setStep] = useState(1);

  const languages = [
    { code: 'hi', label: 'हिन्दी', desc: 'Hindi' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ', desc: 'Punjabi' },
    { code: 'en', label: 'English', desc: 'English' },
  ];

  const handleSelectLanguage = (code) => {
    dispatch(setLanguage(code));
    const welcome =
      code === 'hi'
        ? 'बोल खाता में आपका स्वागत है। बोलकर आसानी से हिसाब रखें।'
        : code === 'pa'
        ? 'ਬੋਲ ਖਾਤਾ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ। ਬੋਲ ਕੇ ਸੌਖਾ ਹਿਸਾਬ ਰੱਖੋ।'
        : 'Welcome to BolKhata. Track expenses simply by speaking.';
    speak(welcome, code);
  };

  const handleFinish = () => {
    localStorage.setItem('bolkhata_onboarded', 'true');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-surface-base p-6 flex flex-col justify-between max-w-lg mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="BolKhata"
            className="w-11 h-11 rounded-2xl object-cover border border-surface-border shadow-card shrink-0"
          />
          <span className="font-black text-xl text-ink-primary">BolKhata</span>
        </div>

        <span className="text-sm font-bold px-3.5 py-1.5 rounded-xl bg-secondary-50 border border-secondary-200 text-secondary-800">
          {step} / 2
        </span>
      </div>

      {/* Step Content */}
      <div className="my-auto py-8 space-y-6">
        {step === 1 ? (
          <div className="space-y-6 text-center">
            <div>
              <h2 className="text-3xl font-black text-ink-primary tracking-tight">
                अपनी भाषा चुनें
              </h2>
              <p className="text-base text-ink-secondary mt-2 font-medium">
                Choose your language / ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2">
              {languages.map((item) => {
                const isSelected = language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectLanguage(item.code)}
                    className={`min-h-[76px] flex items-center justify-between p-5 rounded-3xl border-2 transition-all active:scale-[0.99] shadow-card ${
                      isSelected
                        ? 'bg-primary-50 border-primary-500'
                        : 'bg-surface-card border-surface-border hover:border-surface-strong'
                    }`}
                  >
                    <div className="text-left">
                      <span className="text-xl font-extrabold text-ink-primary block">{item.label}</span>
                      <span className="text-sm text-ink-secondary">{item.desc}</span>
                    </div>

                    {isSelected && (
                      <div className="w-9 h-9 rounded-full bg-primary-500 text-white flex items-center justify-center">
                        <Check size={20} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-6 text-center">
            <div className="w-32 h-32 mx-auto rounded-full bg-primary-50 border border-primary-200 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-primary-500 text-white flex items-center justify-center shadow-mic">
                <Mic size={44} aria-hidden="true" />
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-black text-ink-primary tracking-tight">
                {language === 'hi'
                  ? 'बोलिए और हिसाब लिखें'
                  : language === 'pa'
                  ? 'ਬੋਲੋ ਅਤੇ ਹਿਸਾਬ ਲਿਖੋ'
                  : 'Speak & Track Easily'}
              </h2>
              <p className="text-base text-ink-secondary mt-3 font-medium px-2 leading-relaxed">
                {language === 'hi'
                  ? 'बस माइक दबाइए और बोलिए "50 रुपये सब्ज़ी" या "200 रुपये पेट्रोल"'
                  : language === 'pa'
                  ? 'ਬਸ ਮਾਈਕ ਦਬਾਓ ਤੇ ਬੋਲੋ "50 ਰੁਪਏ ਸਬਜ਼ੀ" ਜਾਂ "200 ਰੁਪਏ ਪੈਟਰੋਲ"'
                  : 'Just tap the mic and say "50 rupees vegetables" or "200 petrol"'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-surface-card border border-surface-border shadow-card text-sm font-semibold text-ink-primary">
              {getTranslation(language, 'voicePromptExample')}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Button */}
      <div className="pb-4">
        {step === 1 ? (
          <BigButton
            onClick={() => setStep(2)}
            variant="primary"
            icon={ArrowRight}
            size="xl"
            className="w-full"
          >
            {getTranslation(language, 'next')}
          </BigButton>
        ) : (
          <BigButton
            onClick={handleFinish}
            variant="success"
            icon={Check}
            size="xl"
            className="w-full"
          >
            {language === 'hi' ? 'शुरू करें' : language === 'pa' ? 'ਸ਼ੁਰੂ ਕਰੋ' : 'Get Started'}
          </BigButton>
        )}
      </div>
    </div>
  );
}
