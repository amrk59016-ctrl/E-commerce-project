import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { validateContactForm } from '../utils/validation';
import { tryApi } from '../utils/safeApi';

const EMPTY_CONTACT = { name: '', email: '', phone: '', message: '' };

export default function ContactPage() {
  const { lang, t, showToast } = useApp();
  const [form, setForm] = useState(EMPTY_CONTACT);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    setFormError('');
    setSent(false);
    if (touched[field]) {
      const nextErrors = validateContactForm(next, lang);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateContactForm(form, lang);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateContactForm(form, lang);
    setTouched({ name: true, email: true, phone: true, message: true });
    setErrors(validationErrors);
    setFormError('');
    setSent(false);

    if (Object.keys(validationErrors).length > 0) {
      showToast(t.toasts.fillRequired);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      };
      const apiRes = await tryApi('/contact', 'POST', payload);
      if (apiRes.available && !apiRes.ok) {
        setFormError(apiRes.error);
        return;
      }

      showToast(t.toasts.messageSent);
      setSent(true);
      setForm(EMPTY_CONTACT);
      setTouched({});
      setErrors({});
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none border transition-colors ${
      errors[field]
        ? 'border-[#DB4444]'
        : 'border-transparent focus:border-[#DB4444]/60'
    }`;

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-12">
        <Link to="/" className="hover:text-black dark:hover:text-white">
          {t.nav.home}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{t.contact.breadcrumb}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Info Card */}
        <div className="lg:col-span-4 bg-white dark:bg-[#14141b] shadow-sm border border-black/10 dark:border-white/10 rounded p-8 flex flex-col gap-8">
          <div className="flex flex-col gap-4 pb-8 border-b border-black/15 dark:border-white/15">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#DB4444] text-white flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <h2 className="font-medium text-base">{t.contact.callTitle}</h2>
            </div>
            <p className="text-sm text-black/75 dark:text-white/75">{t.contact.callDesc}</p>
            <p className="text-sm">{t.contact.phone}</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#DB4444] text-white flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="font-medium text-base">{t.contact.writeTitle}</h2>
            </div>
            <p className="text-sm text-black/75 dark:text-white/75">{t.contact.writeDesc}</p>
            <p className="text-sm">{t.contact.emails}</p>
            <p className="text-sm">Emails: support@exclusive.com</p>
          </div>
        </div>

        {/* Right Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-8 bg-white dark:bg-[#14141b] shadow-sm border border-black/10 dark:border-white/10 rounded p-8 flex flex-col gap-6"
        >
          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded border border-[#DB4444]/40 bg-[#DB4444]/10 px-4 py-3 text-sm text-[#DB4444]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {sent && (
            <div
              role="status"
              className="flex items-center gap-2 rounded border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t.toasts.messageSent}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <input
                id="contact-name"
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
                placeholder={t.contact.yourName}
                aria-invalid={Boolean(errors.name)}
                className={inputClass('name')}
              />
              {errors.name && (
                <p role="alert" className="text-xs text-[#DB4444]">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                placeholder={t.contact.yourEmail}
                aria-invalid={Boolean(errors.email)}
                className={inputClass('email')}
              />
              {errors.email && (
                <p role="alert" className="text-xs text-[#DB4444]">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <input
                id="contact-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                placeholder={t.contact.yourPhone}
                aria-invalid={Boolean(errors.phone)}
                className={inputClass('phone')}
              />
              {errors.phone && (
                <p role="alert" className="text-xs text-[#DB4444]">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <textarea
              id="contact-message"
              rows={7}
              value={form.message}
              onChange={(e) => handleChange('message', e.target.value)}
              onBlur={() => handleBlur('message')}
              placeholder={t.contact.yourMessage}
              aria-invalid={Boolean(errors.message)}
              className={`${inputClass('message')} resize-none`}
            />
            <div className="flex items-center justify-between gap-4">
              {errors.message ? (
                <p role="alert" className="text-xs text-[#DB4444]">
                  {errors.message}
                </p>
              ) : (
                <span />
              )}
              <span className="text-xs text-black/50 dark:text-white/50">
                {form.message.trim().length} / 2000
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#DB4444] hover:bg-[#c03939] disabled:opacity-60 text-white font-medium px-10 py-4 rounded transition-colors cursor-pointer flex items-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.contact.sendMessage}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
