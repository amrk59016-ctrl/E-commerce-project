import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Smartphone,
  ShieldCheck,
  Banknote,
  CheckCircle2,
  Lock,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function PaymentPage() {
  const {
    lang,
    t,
    cartItemsDetailed,
    cartSubtotal,
    cartTotal,
    couponDiscount,
    checkoutInfo,
    clearCart,
    lastOrder,
    setLastOrder,
    showToast,
  } = useApp();

  const navigate = useNavigate();
  const [method, setMethod] = useState(checkoutInfo.paymentMethod || 'card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(checkoutInfo.firstName || '');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [walletPhone, setWalletPhone] = useState(checkoutInfo.phoneNumber || '');
  const [processing, setProcessing] = useState(false);
  const [paidOrder, setPaidOrder] = useState(null);

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handlePay = (e) => {
    e.preventDefault();
    if (method === 'card' && (cardNumber.replace(/\s/g, '').length < 12 || !cardHolder.trim() || !expiry || !cvv)) {
      showToast(t.toasts.fillRequired);
      return;
    }
    if (method === 'wallet' && !walletPhone.trim()) {
      showToast(t.toasts.fillRequired);
      return;
    }

    setProcessing(true);
    setTimeout(() => {
      const order = {
        id: `EXC-${Math.floor(100000 + Math.random() * 900000)}`,
        amount: cartTotal,
        method,
        date: new Date().toLocaleDateString(),
      };
      setPaidOrder(order);
      setLastOrder(order);
      clearCart();
      setProcessing(false);
    }, 1200);
  };

  if (paidOrder) {
    const methodLabel =
      paidOrder.method === 'card'
        ? t.payment.cardMethod
        : paidOrder.method === 'wallet'
        ? t.payment.walletMethod
        : paidOrder.method === 'apple'
        ? t.payment.applePayMethod
        : t.payment.codMethod;

    return (
      <div className="max-w-[700px] mx-auto px-4 py-20 text-center">
        <div className="bg-white dark:bg-[#14141b] border border-black/10 dark:border-white/10 rounded-xl p-10 shadow-lg flex flex-col items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-[#00FF66]/20 text-[#00AA44] flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h1 className="font-heading text-3xl font-bold">{t.payment.successTitle}</h1>
          <p className="text-black/70 dark:text-white/70 max-w-md">{t.payment.successDesc}</p>

          <div className="w-full bg-[#F5F5F5] dark:bg-[#1c1c26] rounded-lg p-5 flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-black/60 dark:text-white/60">{t.payment.orderNumber}:</span>
              <span className="font-semibold" dir="ltr">{paidOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-black/60 dark:text-white/60">{t.payment.paidVia}:</span>
              <span className="font-medium">{methodLabel}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-black/10 dark:border-white/10 pt-3">
              <span>{t.payment.amountPaid}:</span>
              <span className="text-[#DB4444]">${paidOrder.amount}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-10 py-3.5 rounded transition-colors cursor-pointer"
          >
            {t.payment.backHome}
          </button>
        </div>
      </div>
    );
  }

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
        <Link to="/checkout" className="hover:text-black dark:hover:text-white">
          {t.checkout.breadcrumb}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{t.payment.breadcrumb}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold mb-2">
            {t.payment.title}
          </h1>
          <p className="text-sm text-black/60 dark:text-white/60">{t.payment.subtitle}</p>
        </div>
        <div className="flex items-center gap-2 bg-[#00FF66]/15 text-[#008a38] dark:text-[#00FF66] px-4 py-2 rounded-full text-xs sm:text-sm font-medium">
          <Lock className="w-4 h-4" />
          <span>{t.payment.secureBadge}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Payment Method & Form */}
        <form
          onSubmit={handlePay}
          className="lg:col-span-7 bg-white dark:bg-[#14141b] border border-black/15 dark:border-white/15 rounded-lg p-6 sm:p-8 flex flex-col gap-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold">{t.payment.selectMethod}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: 'card', label: t.payment.cardMethod, icon: CreditCard },
              { id: 'wallet', label: t.payment.walletMethod, icon: Smartphone },
              { id: 'apple', label: t.payment.applePayMethod, icon: ShieldCheck },
              { id: 'cod', label: t.payment.codMethod, icon: Banknote },
            ].map((item) => {
              const active = method === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setMethod(item.id)}
                  className={`flex items-center gap-3 p-4 rounded-lg border text-start transition-all cursor-pointer ${
                    active
                      ? 'border-[#DB4444] bg-[#DB4444]/10 text-[#DB4444] font-semibold'
                      : 'border-black/20 dark:border-white/20 hover:border-[#DB4444]'
                  }`}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm">{item.label}</span>
                </button>
              );
            })}
          </div>

          {method === 'card' && (
            <div className="flex flex-col gap-5 pt-2">
              <div className="flex items-center gap-3">
                <img src="/assets/imgImage31.png" alt="Visa" className="h-7 object-contain bg-white px-1.5 rounded" />
                <img src="/assets/imgImage32.png" alt="Mastercard" className="h-7 object-contain bg-white px-1.5 rounded" />
                <img src="/assets/imgImage30.png" alt="bKash" className="h-7 object-contain bg-white px-1.5 rounded" />
                <img src="/assets/imgImage33.png" alt="Nagad" className="h-7 object-contain bg-white px-1.5 rounded" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-black/70 dark:text-white/70">
                  {t.payment.cardNumber}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  placeholder="4532 •••• •••• 8891"
                  className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none focus:ring-2 focus:ring-[#DB4444]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-black/70 dark:text-white/70">
                  {t.payment.cardHolder}
                </label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="MD RIMEL"
                  className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none focus:ring-2 focus:ring-[#DB4444]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-black/70 dark:text-white/70">
                    {t.payment.expiry}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    placeholder="09/28"
                    className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none focus:ring-2 focus:ring-[#DB4444]"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-black/70 dark:text-white/70">
                    {t.payment.cvv}
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    maxLength={4}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                    placeholder="•••"
                    className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none focus:ring-2 focus:ring-[#DB4444]"
                  />
                </div>
              </div>
            </div>
          )}

          {method === 'wallet' && (
            <div className="flex flex-col gap-2 pt-2">
              <label className="text-sm text-black/70 dark:text-white/70">
                {t.payment.walletNumber}
              </label>
              <input
                type="tel"
                dir="ltr"
                value={walletPhone}
                onChange={(e) => setWalletPhone(e.target.value)}
                placeholder="+20 100 123 4567"
                className="bg-[#F5F5F5] dark:bg-[#1d1d26] rounded px-4 py-3.5 outline-none focus:ring-2 focus:ring-[#DB4444]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={processing || cartItemsDetailed.length === 0}
            className="mt-2 bg-[#DB4444] hover:bg-[#c03939] disabled:opacity-50 text-white font-medium py-4 rounded flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {processing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{t.payment.processing}</span>
              </>
            ) : (
              <span>
                {method === 'cod' ? t.payment.confirmCod : `${t.payment.payNow} ($${cartTotal})`}
              </span>
            )}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-5 bg-white dark:bg-[#14141b] border border-black/15 dark:border-white/15 rounded-lg p-6 sm:p-8 flex flex-col gap-5">
          <h2 className="text-xl font-semibold">{t.payment.orderSummary}</h2>

          {cartItemsDetailed.length === 0 ? (
            <p className="text-sm text-black/60 dark:text-white/60">
              {t.cart.empty}{' '}
              <Link to="/" className="text-[#DB4444] underline">
                {t.cart.continueShopping}
              </Link>
            </p>
          ) : (
            <div className="flex flex-col gap-4 max-h-72 overflow-y-auto pe-1">
              {cartItemsDetailed.map(({ product, quantity }) => {
                const title = lang === 'ar' ? product.nameAr : product.nameEn;
                return (
                  <div key={product.id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={title}
                        className="w-12 h-12 object-contain bg-[#F5F5F5] dark:bg-[#1c1c26] rounded p-1"
                      />
                      <div>
                        <p className="text-sm font-medium line-clamp-1">{title}</p>
                        <p className="text-xs text-black/50 dark:text-white/50">
                          {t.cart.quantity}: {quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-medium text-sm">${product.price * quantity}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-col gap-3 pt-4 border-t border-black/15 dark:border-white/15 text-sm">
            <div className="flex justify-between">
              <span>{t.cart.subtotal}:</span>
              <span>${cartSubtotal}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-[#00AA44]">
                <span>Discount (10%):</span>
                <span>-${cartSubtotal - cartTotal}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>{t.cart.shipping}:</span>
              <span>{t.cart.free}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-3 border-t border-black/15 dark:border-white/15">
              <span>{t.cart.total}:</span>
              <span className="text-[#DB4444]">${cartTotal}</span>
            </div>
          </div>

          {lastOrder && (
            <p className="text-xs text-black/50 dark:text-white/50">
              Last order: {lastOrder.id} (${lastOrder.amount})
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
