import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function AuthPage({ mode = 'signup' }) {
  const { t, setUser, showToast } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isSignUp = mode === 'signup';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || (isSignUp && !name.trim())) {
      showToast(t.toasts.fillRequired);
      return;
    }
    setUser({ name: name.trim() || 'Md Rimel', email: email.trim() });
    showToast(isSignUp ? t.toasts.accountCreated : t.toasts.loggedIn);
    navigate('/');
  };

  return (
    <div className="max-w-[1300px] mx-auto px-4 py-14 grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
      <div className="lg:col-span-7 bg-[#CBE4E8] dark:bg-[#192830] rounded overflow-hidden flex items-center justify-center">
        <img
          src="/assets/imgDlBeatsnoop1.png"
          alt="Shopping"
          className="w-full max-h-[620px] object-cover"
        />
      </div>

      <div className="lg:col-span-5 max-w-md w-full mx-auto flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-medium mb-3">
            {isSignUp ? t.auth.createAccount : t.auth.logInTitle}
          </h1>
          <p className="text-sm sm:text-base text-black/70 dark:text-white/70">
            {t.auth.enterDetails}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {isSignUp && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.auth.namePlaceholder}
              className="border-b border-black/30 dark:border-white/30 py-2.5 bg-transparent outline-none focus:border-[#DB4444]"
            />
          )}

          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.auth.emailPhonePlaceholder}
            className="border-b border-black/30 dark:border-white/30 py-2.5 bg-transparent outline-none focus:border-[#DB4444]"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.auth.passwordPlaceholder}
            className="border-b border-black/30 dark:border-white/30 py-2.5 bg-transparent outline-none focus:border-[#DB4444]"
          />

          {isSignUp ? (
            <div className="flex flex-col gap-4 pt-2">
              <button
                type="submit"
                className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium py-4 rounded transition-colors cursor-pointer"
              >
                {t.auth.createBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUser({ name: 'Google User', email: 'user@gmail.com' });
                  showToast(t.toasts.loggedIn);
                  navigate('/');
                }}
                className="border border-black/30 dark:border-white/30 py-3.5 rounded font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                {t.auth.googleSignUp}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-2">
              <button
                type="submit"
                className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-12 py-4 rounded transition-colors cursor-pointer"
              >
                {t.auth.logInBtn}
              </button>
              <Link to="/contact" className="text-[#DB4444] text-sm hover:underline">
                {t.auth.forgotPassword}
              </Link>
            </div>
          )}
        </form>

        <p className="text-center text-sm text-black/70 dark:text-white/70">
          {isSignUp ? t.auth.alreadyHave : t.auth.noAccount}{' '}
          <Link
            to={isSignUp ? '/login' : '/signup'}
            className="font-medium underline underline-offset-4 text-black dark:text-white ms-1"
          >
            {isSignUp ? t.auth.logInBtn : t.nav.signUp}
          </Link>
        </p>
      </div>
    </div>
  );
}
