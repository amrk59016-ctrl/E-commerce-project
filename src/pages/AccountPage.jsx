import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function AccountPage() {
  const { t, user, setUser, showToast } = useApp();
  const [firstName, setFirstName] = useState(user?.name?.split(' ')[0] || 'Md');
  const [lastName, setLastName] = useState(user?.name?.split(' ')[1] || 'Rimel');
  const [email, setEmail] = useState(user?.email || 'rimel1111@gmail.com');
  const [address, setAddress] = useState('Kingston, 5236, United State');

  const handleSave = (e) => {
    e.preventDefault();
    setUser({ name: `${firstName} ${lastName}`.trim(), email });
    showToast(t.toasts.profileSaved);
  };

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      <div className="flex items-center justify-between gap-4 mb-12 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50">
          <Link to="/" className="hover:text-black dark:hover:text-white">
            {t.nav.home}
          </Link>
          <span>/</span>
          <span className="text-black dark:text-white font-medium">{t.footer.myAccount}</span>
        </div>
        <p className="text-sm">
          {t.account.welcome}{' '}
          <span className="text-[#DB4444] font-medium">{user?.name || 'Md Rimel'}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar */}
        <aside className="lg:col-span-3 flex flex-col gap-6 text-sm">
          <div>
            <h3 className="font-semibold text-base mb-3">{t.account.manageAccount}</h3>
            <ul className="flex flex-col gap-2 ps-6 text-black/60 dark:text-white/60">
              <li className="text-[#DB4444] font-medium">{t.account.myProfile}</li>
              <li>{t.account.addressBook}</li>
              <li>
                <Link to="/payment" className="hover:text-[#DB4444]">
                  {t.account.paymentOptions}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-base mb-3">{t.account.myOrders}</h3>
            <ul className="flex flex-col gap-2 ps-6 text-black/60 dark:text-white/60">
              <li>{t.account.myReturns}</li>
              <li>{t.account.myCancellations}</li>
            </ul>
          </div>

          <Link to="/wishlist" className="font-semibold text-base hover:text-[#DB4444]">
            {t.account.myWishlist}
          </Link>
        </aside>

        {/* Edit Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-9 bg-white dark:bg-[#14141b] shadow-sm border border-black/10 dark:border-white/10 rounded p-8 sm:p-12 flex flex-col gap-6"
        >
          <h2 className="text-xl font-medium text-[#DB4444]">{t.account.editProfile}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm">{t.account.firstName}</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3 outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm">{t.account.lastName}</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3 outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm">{t.account.email}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3 outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm">{t.account.address}</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3 outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <label className="text-sm font-medium">{t.account.passwordChanges}</label>
            <input
              type="password"
              placeholder={t.account.currentPassword}
              className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3 outline-none"
            />
            <input
              type="password"
              placeholder={t.account.newPassword}
              className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3 outline-none"
            />
            <input
              type="password"
              placeholder={t.account.confirmPassword}
              className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3 outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-6 pt-2">
            <Link to="/" className="text-sm hover:underline">
              {t.account.cancel}
            </Link>
            <button
              type="submit"
              className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-10 py-3.5 rounded transition-colors cursor-pointer"
            >
              {t.account.saveChanges}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
