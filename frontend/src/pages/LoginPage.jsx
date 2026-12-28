import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, ArrowLeft, UserCheck } from 'lucide-react';
import { loginUser } from '../store/authSlice.js';
import BigButton from '../components/common/BigButton.jsx';
import { getTranslation } from '../utils/i18n.js';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const language = useSelector((state) => state.auth.language) || 'hi';
  const { isLoading, error } = useSelector((state) => state.auth);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) return;

    const res = await dispatch(loginUser({ identifier: identifier.trim(), password }));
    if (res.meta.requestStatus === 'fulfilled') {
      navigate('/');
    }
  };

  const handleDemoLogin = async () => {
    const res = await dispatch(loginUser({ identifier: 'demo@bolkhata.com', password: 'password123' }));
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
          {getTranslation(language, 'login')}
        </h2>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-2xl bg-danger-50 border border-danger-200 text-danger-800 text-sm font-bold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-5 rounded-3xl bg-surface-card border border-surface-border shadow-card space-y-4">
        <div>
          <label htmlFor="login-identifier" className="text-sm font-bold text-ink-primary mb-1.5 block">
            {getTranslation(language, 'phoneOrEmail')}
          </label>
          <input
            id="login-identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={getTranslation(language, 'phonePlaceholder')}
            required
            className="w-full min-h-[52px] p-3.5 rounded-2xl bg-surface-base border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="text-sm font-bold text-ink-primary mb-1.5 block">
            {getTranslation(language, 'password')}
          </label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full min-h-[52px] p-3.5 rounded-2xl bg-surface-base border border-surface-strong text-base font-semibold text-ink-primary focus:outline-none focus:border-primary-500"
          />
        </div>

        <div className="pt-2">
          <BigButton
            type="submit"
            disabled={isLoading || !identifier || !password}
            variant="primary"
            icon={LogIn}
            size="xl"
            className="w-full"
          >
            {isLoading ? getTranslation(language, 'checking') : getTranslation(language, 'login')}
          </BigButton>
        </div>
      </form>

      <div>
        <button
          onClick={handleDemoLogin}
          type="button"
          className="w-full min-h-[52px] py-3 px-4 rounded-2xl bg-secondary-50 hover:bg-secondary-100 border border-secondary-200 text-secondary-800 text-sm font-bold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-card"
        >
          <UserCheck size={18} aria-hidden="true" />
          <span>{getTranslation(language, 'quickDemoLogin')}</span>
        </button>
      </div>

      <div className="text-center pt-1">
        <Link
          to="/register"
          className="inline-flex items-center justify-center min-h-[48px] px-4 text-base font-bold text-primary-700 hover:underline"
        >
          {getTranslation(language, 'newToApp')}
        </Link>
      </div>
    </div>
  );
}
