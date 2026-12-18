import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function CheckoutPage() {
  const {
    lang,
    t,
    cartItemsDetailed,
    cartSubtotal,
    cartTotal,
    applyCoupon,
    checkoutInfo,
    setCheckoutInfo,
    showToast,
  } = useApp();

  const [coupon, setCoupon] = useState('');
  const [saveInfo, setSaveInfo] = useState(true);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !checkoutInfo.firstName.trim() ||
      !checkoutInfo.streetAddress.trim() ||
      !checkoutInfo.townCity.trim() ||
      !checkoutInfo.phoneNumber.trim() ||
      !checkoutInfo.emailAddress.trim()
    ) {
      showToast(t.toasts.fillRequired);
      return;
    }
    navigate('/payment');
  };

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-10 flex-wrap">
        <Link to="/" className="hover:text-black dark:hover:text-white">
          {t.nav.home}
        </Link>
        <span>/</span>
        <Link to="/cart" className="hover:text-black dark:hover:text-white">
          {t.cart.breadcrumb}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{t.checkout.breadcrumb}</span>
      </div>

      <h1 className="font-heading text-3xl sm:text-4xl font-medium mb-10">
        {t.checkout.billingDetails}
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
        {/* Billing Form */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {[
            { key: 'firstName', label: `${t.checkout.firstName}*`, required: true },
            { key: 'companyName', label: t.checkout.companyName, required: false },
            { key: 'streetAddress', label: `${t.checkout.streetAddress}*`, required: true },
            { key: 'apartment', label: t.checkout.apartment, required: false },
            { key: 'townCity', label: `${t.checkout.townCity}*`, required: true },
            { key: 'phoneNumber', label: `${t.checkout.phoneNumber}*`, required: true, type: 'tel' },
            { key: 'emailAddress', label: `${t.checkout.emailAddress}*`, required: true, type: 'email' },
          ].map((field) => (
            <div key={field.key} className="flex flex-col gap-2">
              <label className="text-sm text-black/60 dark:text-white/60">{field.label}</label>
              <input
                type={field.type || 'text'}
                required={field.required}
                value={checkoutInfo[field.key]}
                onChange={(e) =>
                  setCheckoutInfo((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                className="bg-[#F5F5F5] dark:bg-[#181820] rounded px-4 py-3.5 outline-none focus:ring-2 focus:ring-[#DB4444]"
              />
            </div>
          ))}

          <label className="flex items-center gap-3 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={saveInfo}
              onChange={(e) => setSaveInfo(e.target.checked)}
              className="w-5 h-5 accent-[#DB4444]"
            />
            <span>{t.checkout.saveInfo}</span>
          </label>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-6 flex flex-col gap-6 lg:ps-10">
          <div className="flex flex-col gap-5">
            {cartItemsDetailed.map(({ product, quantity }) => {
              const title = lang === 'ar' ? product.nameAr : product.nameEn;
              return (
                <div key={product.id} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={product.image} alt={title} className="w-12 h-12 object-contain" />
                    <span className="text-sm sm:text-base">
                      {title} × {quantity}
                    </span>
                  </div>
                  <span className="font-medium">${product.price * quantity}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 pt-2 border-t border-black/15 dark:border-white/15">
            <div className="flex justify-between pb-3 border-b border-black/15 dark:border-white/15">
              <span>{t.cart.subtotal}:</span>
              <span>${cartSubtotal}</span>
            </div>
            <div className="flex justify-between pb-3 border-b border-black/15 dark:border-white/15">
              <span>{t.cart.shipping}:</span>
              <span>{t.cart.free}</span>
            </div>
            <div className="flex justify-between font-semibold text-lg">
              <span>{t.cart.total}:</span>
              <span>${cartTotal}</span>
            </div>
          </div>

          {/* Payment Options */}
          <div className="flex flex-col gap-4 pt-2">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={checkoutInfo.paymentMethod === 'card'}
                  onChange={() =>
                    setCheckoutInfo((prev) => ({ ...prev, paymentMethod: 'card' }))
                  }
                  className="w-5 h-5 accent-black dark:accent-[#DB4444]"
                />
                <span>{t.checkout.bank}</span>
              </div>
              <div className="flex items-center gap-2">
                <img src="/assets/imgImage30.png" alt="bKash" className="h-6 object-contain" />
                <img src="/assets/imgImage31.png" alt="Visa" className="h-6 object-contain" />
                <img src="/assets/imgImage32.png" alt="Mastercard" className="h-6 object-contain" />
                <img src="/assets/imgImage33.png" alt="Nagad" className="h-6 object-contain" />
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                checked={checkoutInfo.paymentMethod === 'cod'}
                onChange={() =>
                  setCheckoutInfo((prev) => ({ ...prev, paymentMethod: 'cod' }))
                }
                className="w-5 h-5 accent-black dark:accent-[#DB4444]"
              />
              <span>{t.checkout.cod}</span>
            </label>
          </div>

          {/* Coupon */}
          <div className="flex flex-wrap gap-3 pt-2">
            <input
              type="text"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder={t.cart.couponPlaceholder}
              className="flex-1 min-w-[180px] border border-black/40 dark:border-white/40 rounded px-4 py-3 bg-transparent outline-none"
            />
            <button
              type="button"
              onClick={() => applyCoupon(coupon)}
              className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-8 py-3 rounded transition-colors cursor-pointer"
            >
              {t.cart.applyCoupon}
            </button>
          </div>

          <button
            type="submit"
            className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-12 py-4 rounded w-fit transition-colors cursor-pointer"
          >
            {t.checkout.placeOrder}
          </button>
        </div>
      </form>
    </div>
  );
}
