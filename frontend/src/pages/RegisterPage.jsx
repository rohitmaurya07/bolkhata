import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { registerUser } from '../store/authSlice.js';
import BigButton from '../components/common/BigButton.jsx';
import { getTranslation } from '../utils/i18n.js';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { isLoading, error } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !identifier || !password) return;

    const res = await dispatch(
      registerUser({
        name: name.trim(),
        identifier: identifier.trim(),
        password,
        preferredLanguage: language,
      })
    );
    if (res.meta.requestStatus === 'fulfilled') {
      navigate('/');
    }
  };

  return (
    <div className="pb-28 pt-4 px-4 space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          type="button"
          aria-label={getTranslation(language, 'cancel')}
          className="min-w-[48px] min-h-[48px] rounded-2xl bg-surface-card border border-surface-border text-ink-primary flex items-center justify-center active:scale-95 shadow-card"
        >
          <ArrowLeft size={22} />
        </button>
        <h2 className="text-2xl font-black text-ink-primary">
          {getTranslation(language, 'register')}
        </h2>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-2xl bg-danger-50 border border-danger-200 text-danger-800 text-sm font-bold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-4">
        <div>
          <label htmlFor="register-name" className="text-sm font-bold text-ink-primary mb-1.5 block">
            {getTranslation(language, 'fullName')}
          </label>
          <input
            id="register-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={getTranslation(language, 'fullNamePlaceholder')}
            required
            className="w-full min-h-[52px] p-3.5 rounded-2xl bg-surface-base border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500"
          />
        </div>

        <div>
          <label htmlFor="register-identifier" className="text-sm font-bold text-ink-primary mb-1.5 block">
            {getTranslation(language, 'phoneOrEmail')}
          </label>
          <input
            id="register-identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={getTranslation(language, 'phonePlaceholder')}
            required
            className="w-full min-h-[52px] p-3.5 rounded-2xl bg-surface-base border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500"
          />
        </div>

        <div>
          <label htmlFor="register-password" className="text-sm font-bold text-ink-primary mb-1.5 block">
            {getTranslation(language, 'password')}
          </label>
          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={getTranslation(language, 'passwordHint')}
            required
            minLength={4}
            className="w-full min-h-[52px] p-3.5 rounded-2xl bg-surface-base border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500"
          />
        </div>

        <div className="pt-2">
          <BigButton
            type="submit"
            disabled={isLoading || !name || !identifier || !password}
            variant="primary"
            icon={UserPlus}
            size="xl"
            className="w-full"
          >
            {isLoading ? getTranslation(language, 'creating') : getTranslation(language, 'register')}
          </BigButton>
        </div>
      </form>

      <div className="text-center pt-1">
        <Link
          to="/login"
          className="inline-flex items-center justify-center min-h-[48px] px-4 text-base font-bold text-primary-700 hover:underline"
        >
          {getTranslation(language, 'alreadyAccount')}
        </Link>
      </div>
    </div>
  );
}
