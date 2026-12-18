import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Circle, Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PasswordInput from '../components/PasswordInput';
import {
  getPasswordStrength,
  isValidEmail,
  validateForgotPasswordForm,
  validateLoginForm,
  validateSignUpForm,
} from '../utils/validation';
import { authenticateLocalUser, registerLocalUser, tryApi } from '../utils/safeApi';

const EMPTY_FORM = { name: '', email: '', password: '', confirmPassword: '' };

function AuthForm({ mode }) {
  const { lang, t, setUser, showToast } = useApp();
  const navigate = useNavigate();
  const isSignUp = mode === 'signup';

  const [form, setForm] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const strength = getPasswordStrength(form.password);

  const runValidation = (nextForm) =>
    isSignUp ? validateSignUpForm(nextForm, lang) : validateLoginForm(nextForm, lang);

  const handleFieldChange = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    setFormError('');
    if (touched[field] || (field === 'password' && touched.confirmPassword)) {
      const nextErrors = runValidation(nextForm);
      setErrors((prev) => ({
        ...prev,
        [field]: nextErrors[field] || '',
        ...(field === 'password' && touched.confirmPassword
          ? { confirmPassword: nextErrors.confirmPassword || '' }
          : {}),
      }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = runValidation(form);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = runValidation(form);
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    setErrors(validationErrors);
    setFormError('');

    if (Object.keys(validationErrors).length > 0) {
      showToast(t.toasts.fillRequired);
      return;
    }

    setSubmitting(true);
    try {
      const trimmedEmail = form.email.trim();
      const endpoint = isSignUp ? '/signup' : '/login';
      const payload = isSignUp
        ? { name: form.name.trim(), email: trimmedEmail, password: form.password }
        : { email: trimmedEmail, password: form.password };

      if (isValidEmail(trimmedEmail)) {
        const apiRes = await tryApi(endpoint, 'POST', payload);
        if (apiRes.available) {
          if (!apiRes.ok) {
            setFormError(apiRes.error);
            return;
          }
          setUser(apiRes.data);
          showToast(isSignUp ? t.toasts.accountCreated : t.toasts.loggedIn);
          navigate('/');
          return;
        }
      }

      const localRes = isSignUp
        ? await registerLocalUser(payload)
        : await authenticateLocalUser(payload);

      if (!localRes.ok) {
        if (localRes.duplicate) {
          setFormError(
            lang === 'ar'
              ? 'هذا البريد الإلكتروني مسجل بالفعل.'
              : 'An account with this email already exists.'
          );
        } else if (localRes.mismatch) {
          setFormError(
            lang === 'ar'
              ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
              : 'Incorrect email or password.'
          );
        }
        return;
      }

      setUser(localRes.user);
      showToast(isSignUp ? t.toasts.accountCreated : t.toasts.loggedIn);
      navigate('/');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    const forgotErrors = validateForgotPasswordForm({ email: resetEmail }, lang);
    if (forgotErrors.email) {
      setResetError(forgotErrors.email);
      setResetSent(false);
      return;
    }
    setResetError('');
    setResetSent(true);
    showToast(
      lang === 'ar'
        ? 'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.'
        : 'Password reset instructions sent to your email.'
    );
  };

  const inputClass = (field) =>
    `w-full border-b py-2.5 bg-transparent outline-none transition-colors ${
      errors[field]
        ? 'border-[#DB4444] focus:border-[#DB4444]'
        : 'border-black/30 dark:border-white/30 focus:border-[#DB4444]'
    }`;

  return (
    <div className="lg:col-span-5 max-w-md w-full mx-auto flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-3xl sm:text-4xl font-medium mb-3">
          {isSignUp ? t.auth.createAccount : t.auth.logInTitle}
        </h1>
        <p className="text-sm sm:text-base text-black/70 dark:text-white/70">
          {t.auth.enterDetails}
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded border border-[#DB4444]/40 bg-[#DB4444]/10 px-4 py-3 text-sm text-[#DB4444]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {isSignUp && (
          <div className="flex flex-col gap-1.5">
            <input
              id="auth-name"
              name="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              placeholder={t.auth.namePlaceholder}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'auth-name-error' : undefined}
              className={inputClass('name')}
            />
            {errors.name && (
              <p id="auth-name-error" role="alert" className="text-xs text-[#DB4444]">
                {errors.name}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <input
            id="auth-email"
            name="email"
            type="text"
            autoComplete="email"
            value={form.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            placeholder={t.auth.emailPhonePlaceholder}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'auth-email-error' : undefined}
            className={inputClass('email')}
          />
          {errors.email && (
            <p id="auth-email-error" role="alert" className="text-xs text-[#DB4444]">
              {errors.email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <PasswordInput
            id="auth-password"
            name="password"
            value={form.password}
            onChange={(e) => handleFieldChange('password', e.target.value)}
            onBlur={() => handleBlur('password')}
            placeholder={t.auth.passwordPlaceholder}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            error={errors.password}
            inputClassName={inputClass('password')}
            lang={lang}
          />
          {errors.password && (
            <p id="auth-password-error" role="alert" className="text-xs text-[#DB4444]">
              {errors.password}
            </p>
          )}

          {isSignUp && form.password && (
            <div className="pt-1 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-black/60 dark:text-white/60">
                  {lang === 'ar' ? 'قوة كلمة المرور:' : 'Password strength:'}
                </span>
                <span className="font-medium">
                  {lang === 'ar' ? strength.ar : strength.en}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`h-1.5 rounded-full transition-colors ${
                      strength.score >= step ? strength.color : 'bg-black/15 dark:bg-white/15'
                    }`}
                  />
                ))}
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-black/65 dark:text-white/65">
                <li className="flex items-center gap-1">
                  {strength.checks.minLength ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Circle className="w-3 h-3 opacity-50" />
                  )}
                  <span>{lang === 'ar' ? '8 أحرف على الأقل' : '8+ characters'}</span>
                </li>
                <li className="flex items-center gap-1">
                  {strength.checks.hasLetter && strength.checks.hasNumber ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Circle className="w-3 h-3 opacity-50" />
                  )}
                  <span>{lang === 'ar' ? 'حرف ورقم' : 'Letter & number'}</span>
                </li>
              </ul>
            </div>
          )}
        </div>

        {isSignUp && (
          <div className="flex flex-col gap-1.5">
            <PasswordInput
              id="auth-confirm-password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
              onBlur={() => handleBlur('confirmPassword')}
              placeholder={lang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
              autoComplete="new-password"
              error={errors.confirmPassword}
              inputClassName={inputClass('confirmPassword')}
              lang={lang}
            />
            {errors.confirmPassword && (
              <p
                id="auth-confirm-password-error"
                role="alert"
                className="text-xs text-[#DB4444]"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>
        )}

        {isSignUp ? (
          <div className="flex flex-col gap-4 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#DB4444] hover:bg-[#c03939] disabled:opacity-60 text-white font-medium py-4 rounded transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.auth.createBtn}</span>
            </button>
            <button
              type="button"
              disabled={submitting}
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
          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#DB4444] hover:bg-[#c03939] disabled:opacity-60 text-white font-medium px-12 py-4 rounded transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.auth.logInBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setForgotOpen((prev) => !prev);
                setResetSent(false);
                setResetError('');
              }}
              className="text-[#DB4444] text-sm hover:underline cursor-pointer"
            >
              {t.auth.forgotPassword}
            </button>
          </div>
        )}
      </form>

      {!isSignUp && forgotOpen && (
        <form
          onSubmit={handleForgotSubmit}
          noValidate
          className="border border-black/15 dark:border-white/15 rounded p-4 bg-[#FAFAFA] dark:bg-[#14141b] flex flex-col gap-3"
        >
          <p className="text-sm font-medium">
            {lang === 'ar' ? 'استعادة كلمة المرور' : 'Reset your password'}
          </p>
          <input
            type="email"
            value={resetEmail}
            onChange={(e) => {
              setResetEmail(e.target.value);
              setResetError('');
            }}
            placeholder={lang === 'ar' ? 'أدخل بريدك الإلكتروني' : 'Enter your email address'}
            aria-invalid={Boolean(resetError)}
            className="border border-black/20 dark:border-white/20 rounded px-3 py-2 text-sm bg-white dark:bg-[#1d1d26] outline-none focus:border-[#DB4444]"
          />
          {resetError && (
            <p role="alert" className="text-xs text-[#DB4444]">
              {resetError}
            </p>
          )}
          {resetSent && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              {lang === 'ar'
                ? 'إذا كان البريد مسجلاً لدينا، ستصلك تعليمات الاستعادة خلال دقائق.'
                : 'If an account exists for that email, reset instructions are on the way.'}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <button
              type="submit"
              className="bg-[#DB4444] hover:bg-[#c03939] text-white text-xs font-medium px-4 py-2 rounded cursor-pointer"
            >
              {lang === 'ar' ? 'إرسال الرابط' : 'Send Reset Link'}
            </button>
            <Link to="/contact" className="text-xs text-black/65 dark:text-white/65 hover:underline">
              {lang === 'ar' ? 'تواصل مع الدعم' : 'Contact Support'}
            </Link>
          </div>
        </form>
      )}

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
  );
}

export default function AuthPage({ mode = 'signup' }) {
  return (
    <div className="max-w-[1300px] mx-auto px-4 py-14 grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
      <div className="lg:col-span-7 bg-[#CBE4E8] dark:bg-[#192830] rounded overflow-hidden flex items-center justify-center">
        <img
          src="/assets/imgDlBeatsnoop1.png"
          alt="Shopping"
          className="w-full max-h-[620px] object-cover"
        />
      </div>

      <AuthForm key={mode} mode={mode} />
    </div>
  );
}
