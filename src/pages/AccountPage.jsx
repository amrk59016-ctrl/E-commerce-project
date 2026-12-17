import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import PasswordInput from '../components/PasswordInput';
import {
  getPasswordStrength,
  validateAddressForm,
  validateProfileForm,
} from '../utils/validation';
import {
  loadLocalOrders,
  loadSavedAddresses,
  saveAddresses,
  tryApi,
  updateLocalUserProfile,
} from '../utils/safeApi';

function splitName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || 'Md',
    lastName: parts.slice(1).join(' ') || 'Rimel',
  };
}

function buildInitialProfile(user) {
  const names = splitName(user?.name || 'Md Rimel');
  return {
    firstName: names.firstName,
    lastName: names.lastName,
    email: user?.email || 'rimel1111@gmail.com',
    address: user?.address || 'Kingston, 5236, United State',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };
}

function ProfileEditSection({ user, setUser, setCheckoutInfo, lang, t, showToast, fieldClass }) {
  const [profile, setProfile] = useState(() => buildInitialProfile(user));
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);

  const strength = getPasswordStrength(profile.newPassword);

  const handleProfileChange = (field, value) => {
    const next = { ...profile, [field]: value };
    setProfile(next);
    setFormError('');
    setSavedNotice(false);
    if (touched[field] || field.includes('Password')) {
      const nextErrors = validateProfileForm(next, lang);
      setErrors((prev) => ({
        ...prev,
        [field]: nextErrors[field] || '',
        ...(field.includes('Password')
          ? {
              currentPassword:
                touched.currentPassword || nextErrors.currentPassword
                  ? nextErrors.currentPassword || ''
                  : '',
              newPassword:
                touched.newPassword || nextErrors.newPassword
                  ? nextErrors.newPassword || ''
                  : '',
              confirmPassword:
                touched.confirmPassword || nextErrors.confirmPassword
                  ? nextErrors.confirmPassword || ''
                  : '',
            }
          : {}),
      }));
    }
  };

  const handleProfileBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateProfileForm(profile, lang);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
  };

  const handleCancelEdit = () => {
    setProfile(buildInitialProfile(user));
    setTouched({});
    setErrors({});
    setFormError('');
    setSavedNotice(false);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const validationErrors = validateProfileForm(profile, lang);
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      address: true,
      currentPassword: true,
      newPassword: true,
      confirmPassword: true,
    });
    setErrors(validationErrors);
    setFormError('');
    setSavedNotice(false);

    if (Object.keys(validationErrors).length > 0) {
      showToast(t.toasts.fillRequired);
      return;
    }

    setSaving(true);
    try {
      const fullName = `${profile.firstName.trim()} ${profile.lastName.trim()}`.trim();
      const trimmedAddress = profile.address.trim();
      const trimmedEmail = profile.email.trim();

      if (user?.id) {
        const apiRes = await tryApi('/profile', 'PATCH', {
          name: fullName,
          address: trimmedAddress,
        });
        if (apiRes.available && !apiRes.ok && apiRes.status !== 401) {
          setFormError(apiRes.error);
          return;
        }
      }

      const localRes = await updateLocalUserProfile({
        previousEmail: user?.email || trimmedEmail,
        name: fullName,
        email: trimmedEmail,
        address: trimmedAddress,
        currentPassword: profile.currentPassword,
        newPassword: profile.newPassword,
      });

      if (!localRes.ok && localRes.wrongCurrentPassword) {
        setErrors((prev) => ({
          ...prev,
          currentPassword:
            lang === 'ar'
              ? 'كلمة المرور الحالية غير صحيحة.'
              : 'Current password is incorrect.',
        }));
        return;
      }

      setUser({
        ...(user || {}),
        name: fullName,
        email: trimmedEmail,
        address: trimmedAddress,
      });

      if (typeof setCheckoutInfo === 'function') {
        setCheckoutInfo((prev) => ({
          ...prev,
          firstName: fullName,
          streetAddress: trimmedAddress,
          emailAddress: trimmedEmail,
        }));
      }

      setProfile((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
      setTouched({});
      setSavedNotice(true);
      showToast(t.toasts.profileSaved);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveProfile} noValidate className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-xl font-medium text-[#DB4444] flex items-center gap-2">
          <User className="w-5 h-5" />
          <span>{t.account.editProfile}</span>
        </h2>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            {t.toasts.profileSaved}
          </span>
        )}
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded border border-[#DB4444]/40 bg-[#DB4444]/10 px-4 py-3 text-sm text-[#DB4444]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="profile-firstName" className="text-sm">
            {t.account.firstName}
          </label>
          <input
            id="profile-firstName"
            type="text"
            value={profile.firstName}
            onChange={(e) => handleProfileChange('firstName', e.target.value)}
            onBlur={() => handleProfileBlur('firstName')}
            aria-invalid={Boolean(errors.firstName)}
            className={fieldClass(errors.firstName)}
          />
          {errors.firstName && (
            <p role="alert" className="text-xs text-[#DB4444]">
              {errors.firstName}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="profile-lastName" className="text-sm">
            {t.account.lastName}
          </label>
          <input
            id="profile-lastName"
            type="text"
            value={profile.lastName}
            onChange={(e) => handleProfileChange('lastName', e.target.value)}
            onBlur={() => handleProfileBlur('lastName')}
            aria-invalid={Boolean(errors.lastName)}
            className={fieldClass(errors.lastName)}
          />
          {errors.lastName && (
            <p role="alert" className="text-xs text-[#DB4444]">
              {errors.lastName}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="profile-email" className="text-sm">
            {t.account.email}
          </label>
          <input
            id="profile-email"
            type="email"
            value={profile.email}
            onChange={(e) => handleProfileChange('email', e.target.value)}
            onBlur={() => handleProfileBlur('email')}
            aria-invalid={Boolean(errors.email)}
            className={fieldClass(errors.email)}
          />
          {errors.email && (
            <p role="alert" className="text-xs text-[#DB4444]">
              {errors.email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="profile-address" className="text-sm">
            {t.account.address}
          </label>
          <input
            id="profile-address"
            type="text"
            value={profile.address}
            onChange={(e) => handleProfileChange('address', e.target.value)}
            onBlur={() => handleProfileBlur('address')}
            aria-invalid={Boolean(errors.address)}
            className={fieldClass(errors.address)}
          />
          {errors.address && (
            <p role="alert" className="text-xs text-[#DB4444]">
              {errors.address}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 pt-2">
        <label className="text-sm font-medium">{t.account.passwordChanges}</label>

        <div className="flex flex-col gap-1.5">
          <PasswordInput
            id="profile-currentPassword"
            name="currentPassword"
            value={profile.currentPassword}
            onChange={(e) => handleProfileChange('currentPassword', e.target.value)}
            onBlur={() => handleProfileBlur('currentPassword')}
            placeholder={t.account.currentPassword}
            autoComplete="current-password"
            error={errors.currentPassword}
            inputClassName={fieldClass(errors.currentPassword)}
            lang={lang}
          />
          {errors.currentPassword && (
            <p role="alert" className="text-xs text-[#DB4444]">
              {errors.currentPassword}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <PasswordInput
            id="profile-newPassword"
            name="newPassword"
            value={profile.newPassword}
            onChange={(e) => handleProfileChange('newPassword', e.target.value)}
            onBlur={() => handleProfileBlur('newPassword')}
            placeholder={t.account.newPassword}
            autoComplete="new-password"
            error={errors.newPassword}
            inputClassName={fieldClass(errors.newPassword)}
            lang={lang}
          />
          {errors.newPassword && (
            <p role="alert" className="text-xs text-[#DB4444]">
              {errors.newPassword}
            </p>
          )}
          {profile.newPassword && (
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={`h-1.5 rounded-full ${
                    strength.score >= step
                      ? strength.color
                      : 'bg-black/15 dark:bg-white/15'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <PasswordInput
            id="profile-confirmPassword"
            name="confirmPassword"
            value={profile.confirmPassword}
            onChange={(e) => handleProfileChange('confirmPassword', e.target.value)}
            onBlur={() => handleProfileBlur('confirmPassword')}
            placeholder={t.account.confirmPassword}
            autoComplete="new-password"
            error={errors.confirmPassword}
            inputClassName={fieldClass(errors.confirmPassword)}
            lang={lang}
          />
          {errors.confirmPassword && (
            <p role="alert" className="text-xs text-[#DB4444]">
              {errors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-6 pt-2">
        <button
          type="button"
          onClick={handleCancelEdit}
          className="text-sm hover:underline cursor-pointer"
        >
          {t.account.cancel}
        </button>
        <button
          type="submit"
          disabled={saving}
          className="bg-[#DB4444] hover:bg-[#c03939] disabled:opacity-60 text-white font-medium px-10 py-3.5 rounded transition-colors cursor-pointer"
        >
          {t.account.saveChanges}
        </button>
      </div>
    </form>
  );
}

export default function AccountPage() {
  const { lang, t, user, setUser, wishlist, lastOrder, setCheckoutInfo, showToast } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');
  const [addresses, setAddresses] = useState(() =>
    loadSavedAddresses(user?.name, user?.address)
  );
  const [newAddr, setNewAddr] = useState({
    label: '',
    recipient: user?.name || '',
    street: '',
    city: '',
    phone: '',
  });
  const [addrErrors, setAddrErrors] = useState({});
  const [addrFormOpen, setAddrFormOpen] = useState(false);

  const [orders, setOrders] = useState(() => loadLocalOrders(lastOrder));
  const [loadingOrders, setLoadingOrders] = useState(false);

  const openOrdersTab = async (tabKey) => {
    setActiveTab(tabKey);
    setLoadingOrders(true);
    try {
      const res = await tryApi('/orders');
      if (res.available && res.ok && Array.isArray(res.data)) {
        setOrders(res.data);
      } else {
        setOrders(loadLocalOrders(lastOrder));
      }
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    const validationErrors = validateAddressForm(newAddr, lang);
    setAddrErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const item = {
      id: `addr-${Date.now()}`,
      label: newAddr.label.trim(),
      recipient: newAddr.recipient.trim(),
      street: newAddr.street.trim(),
      city: newAddr.city.trim(),
      phone: newAddr.phone.trim(),
      isDefault: addresses.length === 0,
    };
    const next = [...addresses, item];
    setAddresses(next);
    saveAddresses(next);
    setNewAddr({ label: '', recipient: user?.name || '', street: '', city: '', phone: '' });
    setAddrErrors({});
    setAddrFormOpen(false);
    showToast(lang === 'ar' ? 'تمت إضافة العنوان بنجاح!' : 'Address added successfully!');
  };

  const setDefaultAddress = (id) => {
    const next = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    setAddresses(next);
    saveAddresses(next);
    const chosen = next.find((a) => a.id === id);
    if (chosen) {
      setUser((prev) => ({
        ...(prev || {}),
        address: `${chosen.street}, ${chosen.city}`,
      }));
    }
    showToast(lang === 'ar' ? 'تم تعيين العنوان الافتراضي.' : 'Default address updated.');
  };

  const deleteAddress = (id) => {
    const next = addresses.filter((a) => a.id !== id);
    if (next.length > 0 && !next.some((a) => a.isDefault)) {
      next[0].isDefault = true;
    }
    setAddresses(next);
    saveAddresses(next);
  };

  const handleLogout = async () => {
    await tryApi('/logout', 'POST');
    setUser(null);
    showToast(lang === 'ar' ? 'تم تسجيل الخروج بنجاح.' : 'Logged out successfully.');
    navigate('/login');
  };

  const fieldClass = (error) =>
    `bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3 outline-none border transition-colors w-full ${
      error
        ? 'border-[#DB4444]'
        : 'border-transparent focus:border-[#DB4444]/60'
    }`;

  const sidebarItemClass = (tabKey) =>
    `text-start cursor-pointer transition-colors ${
      activeTab === tabKey
        ? 'text-[#DB4444] font-medium'
        : 'hover:text-[#DB4444]'
    }`;

  const filteredOrders = orders.filter((order) => {
    const status = String(order?.status || '').toLowerCase();
    if (activeTab === 'returns') return status === 'returned';
    if (activeTab === 'cancellations') return status === 'cancelled';
    return true;
  });

  const userKey = `${user?.name || ''}|${user?.email || ''}|${user?.address || ''}`;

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

      {!user && (
        <div className="mb-8 rounded border border-amber-500/40 bg-amber-500/10 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm">
            {lang === 'ar'
              ? 'أنت غير مسجل الدخول حاليًا. سجل الدخول لحفظ بيانات حسابك.'
              : 'You are currently signed out. Sign in to sync and manage your personal account.'}
          </p>
          <Link
            to="/login"
            className="bg-[#DB4444] hover:bg-[#c03939] text-white text-sm font-medium px-5 py-2 rounded transition-colors"
          >
            {t.nav.logIn}
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar */}
        <aside className="lg:col-span-3 flex flex-col gap-6 text-sm">
          <div>
            <h3 className="font-semibold text-base mb-3">{t.account.manageAccount}</h3>
            <ul className="flex flex-col gap-2 ps-6 text-black/60 dark:text-white/60">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={sidebarItemClass('profile')}
                >
                  {t.account.myProfile}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab('addresses')}
                  className={sidebarItemClass('addresses')}
                >
                  {t.account.addressBook}
                </button>
              </li>
              <li>
                <Link to="/payment" className="hover:text-[#DB4444] transition-colors">
                  {t.account.paymentOptions}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-base mb-3">{t.account.myOrders}</h3>
            <ul className="flex flex-col gap-2 ps-6 text-black/60 dark:text-white/60">
              <li>
                <button
                  type="button"
                  onClick={() => openOrdersTab('orders')}
                  className={sidebarItemClass('orders')}
                >
                  {t.account.myOrders}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openOrdersTab('returns')}
                  className={sidebarItemClass('returns')}
                >
                  {t.account.myReturns}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openOrdersTab('cancellations')}
                  className={sidebarItemClass('cancellations')}
                >
                  {t.account.myCancellations}
                </button>
              </li>
            </ul>
          </div>

          <Link
            to="/wishlist"
            className="font-semibold text-base hover:text-[#DB4444] flex items-center justify-between"
          >
            <span>{t.account.myWishlist}</span>
            {Array.isArray(wishlist) && (
              <span className="text-xs bg-black/10 dark:bg-white/10 px-2 py-0.5 rounded-full">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-[#DB4444] font-medium hover:underline w-fit cursor-pointer pt-2 border-t border-black/10 dark:border-white/10"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.nav.logout}</span>
          </button>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9 bg-white dark:bg-[#14141b] shadow-sm border border-black/10 dark:border-white/10 rounded p-8 sm:p-12">
          {activeTab === 'profile' && (
            <ProfileEditSection
              key={userKey}
              user={user}
              setUser={setUser}
              setCheckoutInfo={setCheckoutInfo}
              lang={lang}
              t={t}
              showToast={showToast}
              fieldClass={fieldClass}
            />
          )}

          {activeTab === 'addresses' && (
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <h2 className="text-xl font-medium text-[#DB4444] flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>{t.account.addressBook}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setAddrFormOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 bg-[#DB4444] hover:bg-[#c03939] text-white text-sm font-medium px-4 py-2 rounded cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إضافة عنوان' : 'Add Address'}</span>
                </button>
              </div>

              {addrFormOpen && (
                <form
                  onSubmit={handleAddAddress}
                  noValidate
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-black/10 dark:border-white/10 rounded p-5 bg-[#FAFAFA] dark:bg-[#191922]"
                >
                  <div>
                    <input
                      type="text"
                      value={newAddr.label}
                      onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                      placeholder={lang === 'ar' ? 'التسمية (مثل: المنزل / العمل)' : 'Label (Home / Work)'}
                      className={fieldClass(addrErrors.label)}
                    />
                    {addrErrors.label && (
                      <p className="text-xs text-[#DB4444] mt-1">{addrErrors.label}</p>
                    )}
                  </div>
                  <div>
                    <input
                      type="text"
                      value={newAddr.recipient}
                      onChange={(e) => setNewAddr({ ...newAddr, recipient: e.target.value })}
                      placeholder={lang === 'ar' ? 'اسم المستلم' : 'Recipient Name'}
                      className={fieldClass(addrErrors.recipient)}
                    />
                    {addrErrors.recipient && (
                      <p className="text-xs text-[#DB4444] mt-1">{addrErrors.recipient}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={newAddr.street}
                      onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                      placeholder={lang === 'ar' ? 'العنوان بالتفصيل' : 'Street Address'}
                      className={fieldClass(addrErrors.street)}
                    />
                    {addrErrors.street && (
                      <p className="text-xs text-[#DB4444] mt-1">{addrErrors.street}</p>
                    )}
                  </div>
                  <div>
                    <input
                      type="text"
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      placeholder={lang === 'ar' ? 'المدينة' : 'City'}
                      className={fieldClass(addrErrors.city)}
                    />
                    {addrErrors.city && (
                      <p className="text-xs text-[#DB4444] mt-1">{addrErrors.city}</p>
                    )}
                  </div>
                  <div>
                    <input
                      type="tel"
                      value={newAddr.phone}
                      onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                      placeholder={lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                      className={fieldClass(addrErrors.phone)}
                    />
                    {addrErrors.phone && (
                      <p className="text-xs text-[#DB4444] mt-1">{addrErrors.phone}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setAddrFormOpen(false)}
                      className="text-sm px-4 py-2 hover:underline cursor-pointer"
                    >
                      {t.account.cancel}
                    </button>
                    <button
                      type="submit"
                      className="bg-[#DB4444] hover:bg-[#c03939] text-white text-sm font-medium px-6 py-2 rounded cursor-pointer"
                    >
                      {t.account.saveChanges}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`border rounded p-5 flex flex-col gap-2 ${
                      addr.isDefault
                        ? 'border-[#DB4444] bg-[#DB4444]/5'
                        : 'border-black/15 dark:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="text-xs bg-[#DB4444] text-white px-2.5 py-0.5 rounded-full">
                          {lang === 'ar' ? 'الافتراضي' : 'Default'}
                        </span>
                      )}
                    </div>
                    <p className="text-sm">{addr.recipient}</p>
                    <p className="text-sm text-black/70 dark:text-white/70">
                      {addr.street}, {addr.city}
                    </p>
                    <p className="text-xs text-black/60 dark:text-white/60" dir="ltr">
                      {addr.phone}
                    </p>
                    <div className="flex items-center justify-between pt-2 text-xs">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="text-[#DB4444] font-medium hover:underline cursor-pointer"
                        >
                          {lang === 'ar' ? 'تعيين كافتراضي' : 'Set as default'}
                        </button>
                      ) : (
                        <span />
                      )}
                      {addresses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="text-black/50 hover:text-[#DB4444] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(activeTab === 'orders' || activeTab === 'returns' || activeTab === 'cancellations') && (
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-medium text-[#DB4444] flex items-center gap-2">
                {activeTab === 'orders' && <Package className="w-5 h-5" />}
                {activeTab === 'returns' && <RotateCcw className="w-5 h-5" />}
                {activeTab === 'cancellations' && <XCircle className="w-5 h-5" />}
                <span>
                  {activeTab === 'orders'
                    ? t.account.myOrders
                    : activeTab === 'returns'
                      ? t.account.myReturns
                      : t.account.myCancellations}
                </span>
              </h2>

              {loadingOrders ? (
                <p className="text-sm text-black/60 dark:text-white/60">
                  {lang === 'ar' ? 'جاري تحميل الطلبات...' : 'Loading orders...'}
                </p>
              ) : filteredOrders.length === 0 ? (
                <div className="border border-dashed border-black/20 dark:border-white/20 rounded p-10 text-center flex flex-col items-center gap-4">
                  <p className="text-black/65 dark:text-white/65">
                    {activeTab === 'returns'
                      ? lang === 'ar'
                        ? 'لا توجد طلبات مرتجعة حاليًا. نوفر استرجاعاً مجانياً خلال 30 يوماً.'
                        : 'No returned orders yet. Eligible items qualify for free 30-day returns.'
                      : activeTab === 'cancellations'
                        ? lang === 'ar'
                          ? 'لا توجد طلبات ملغاة.'
                          : 'You have no cancelled orders.'
                        : lang === 'ar'
                          ? 'لا توجد طلبات مسجلة حتى الآن.'
                          : 'You have not placed any orders yet.'}
                  </p>
                  <Link
                    to="/"
                    className="bg-[#DB4444] hover:bg-[#c03939] text-white text-sm font-medium px-6 py-2.5 rounded transition-colors"
                  >
                    {lang === 'ar' ? 'ابدأ التسوق' : 'Start Shopping'}
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-black/15 dark:border-white/15 rounded p-5 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold">
                          #{order.orderNumber || order.id}
                        </span>
                        <span className="text-xs text-black/60 dark:text-white/60">
                          {order.date ? new Date(order.date).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-medium">${order.amount ?? order.total ?? 0}</span>
                        <span className="text-xs px-3 py-1 rounded-full bg-black/5 dark:bg-white/10">
                          {order.status || 'Processing'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
