import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ContactPage() {
  const { t, showToast } = useApp();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      showToast(t.toasts.fillRequired);
      return;
    }
    showToast(t.toasts.messageSent);
    setForm({ name: '', email: '', phone: '', message: '' });
  };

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
          </div>
        </div>

        {/* Right Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white dark:bg-[#14141b] shadow-sm border border-black/10 dark:border-white/10 rounded p-8 flex flex-col gap-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={t.contact.yourName}
              className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none"
            />
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={t.contact.yourEmail}
              className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none"
            />
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder={t.contact.yourPhone}
              className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none"
            />
          </div>

          <textarea
            rows={7}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder={t.contact.yourMessage}
            className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none resize-none"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-10 py-4 rounded transition-colors cursor-pointer"
            >
              {t.contact.sendMessage}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
