import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context/AppContext";

export default function CheckoutPage() {
  const {
    lang,
    t,
    cartItemsDetailed,
    cartSubtotal,
    cartTotal,
    applyCoupon,
    clearCart,
    checkoutInfo,
    setCheckoutInfo,
    showToast,
    user,
    setUser,
    setLastOrder,
    couponDiscount,
  } = useApp();

  const [coupon, setCoupon] = useState("");
  const [saveInfo, setSaveInfo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [proofName, setProofName] = useState("");
  const [proofImage, setProofImage] = useState("");
  const [settings, setSettings] = useState(null);
  const requestId = useRef(crypto.randomUUID());
  const submitLock = useRef(false);
  const uploadVersion = useRef(0);
  const navigate = useNavigate();

  const transferMethod = checkoutInfo.paymentMethod === 'instapay' || checkoutInfo.paymentMethod === 'vodafone';
  const selectedTransferNumber = checkoutInfo.paymentMethod === 'instapay'
    ? settings?.instapayNumber
    : checkoutInfo.paymentMethod === 'vodafone'
      ? settings?.vodafoneCashNumber
      : null;

  useEffect(() => {
    if (!transferMethod) return;
    api('/payment-settings')
      .then(setSettings)
      .catch((error) => showToast(error.message));
  }, [transferMethod, checkoutInfo.paymentMethod]);

  const readFile = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });

  const handleProofChange = async (e) => {
    const version = ++uploadVersion.current;
    const file = e.target.files?.[0];
    if (!file) {
      setProofName('');
      setProofImage('');
      return;
    }
    setProofName('');
    setProofImage('');
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) {
      showToast('Please upload an image file for the payment proof.');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('The payment proof image must be 2MB or less.');
      e.target.value = '';
      return;
    }
    try {
      const image = await readFile(file);
      if (version !== uploadVersion.current) return;
      setProofName(file.name);
      setProofImage(image);
    } catch (error) {
      showToast(error.message);
    }
  };

  const validate = () => {
    if (
      !checkoutInfo.firstName.trim() ||
      !checkoutInfo.streetAddress.trim() ||
      !checkoutInfo.townCity.trim() ||
      !checkoutInfo.phoneNumber.trim() ||
      !checkoutInfo.emailAddress.trim()
    ) {
      showToast(t.toasts.fillRequired);
      return false;
    }
    if (!cartItemsDetailed.length) {
      showToast('Cart is empty');
      return false;
    }
    if (transferMethod) {
      if (!selectedTransferNumber) {
        showToast('Transfer number is not configured yet.');
        return false;
      }
      if (!reference.trim()) {
        showToast('Please enter the transfer reference.');
        return false;
      }
      if (!proofImage) {
        showToast('Please upload the payment proof image.');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLock.current || !validate()) return;

    submitLock.current = true;
    setBusy(true);
    try {
      if (saveInfo) {
        const updatedUser = await api('/profile', 'PATCH', {
          name: user.name,
          address: checkoutInfo.streetAddress,
        });
        setUser(updatedUser);
      }

      const order = await api('/orders', 'POST', {
        requestId: requestId.current,
        items: cartItemsDetailed.map(({ productId, quantity, color, size }) => ({
          productId,
          quantity,
          color,
          size,
        })),
        info: checkoutInfo,
        reference,
        proofName,
        proofImage,
        coupon: couponDiscount ? 'EXCLUSIVE10' : null,
      });

      setLastOrder(order);
      clearCart();
      showToast('Order submitted successfully');
      navigate('/account');
    } catch (error) {
      showToast(error.message);
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  };

  const methodLabel = checkoutInfo.paymentMethod === 'instapay'
    ? 'InstaPay'
    : checkoutInfo.paymentMethod === 'vodafone'
      ? 'Vodafone Cash'
      : 'Cash on Delivery';

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-10 flex-wrap">
        <Link to="/" className="hover:text-black dark:hover:text-white">{t.nav.home}</Link>
        <span>/</span>
        <Link to="/cart" className="hover:text-black dark:hover:text-white">{t.cart.breadcrumb}</Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{t.checkout.breadcrumb}</span>
      </div>

      <h1 className="font-heading text-3xl sm:text-4xl font-medium mb-10">{t.checkout.billingDetails}</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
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
                onChange={(e) => setCheckoutInfo((prev) => ({ ...prev, [field.key]: e.target.value }))}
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

        <div className="lg:col-span-6 flex flex-col gap-6 lg:ps-10">
          <div className="flex flex-col gap-5">
            {cartItemsDetailed.map(({ product, quantity, lineId, image, color, size }) => {
              const title = lang === 'ar' ? product.nameAr : product.nameEn;
              return (
                <div key={lineId} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={image || product.image} alt={title} className="w-12 h-12 object-contain" />
                    <span className="text-sm sm:text-base">
                      {title} × {quantity}{size ? ` · ${size}` : ''}{color ? ` · ${color}` : ''}
                    </span>
                  </div>
                  <span className="font-medium">${product.price * quantity}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 pt-2 border-t border-black/15 dark:border-white/15">
            <div className="flex justify-between pb-3 border-b border-black/15 dark:border-white/15"><span>{t.cart.subtotal}:</span><span>${cartSubtotal}</span></div>
            <div className="flex justify-between pb-3 border-b border-black/15 dark:border-white/15"><span>{t.cart.shipping}:</span><span>{t.cart.free}</span></div>
            <div className="flex justify-between font-semibold text-lg"><span>{t.cart.total}:</span><span>${cartTotal}</span></div>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="radio" name="paymentMethod" checked={checkoutInfo.paymentMethod === 'cod'} onChange={() => setCheckoutInfo((prev) => ({ ...prev, paymentMethod: 'cod' }))} className="w-5 h-5 accent-black dark:accent-[#DB4444]" />
              <span>{t.checkout.cod}</span>
            </label>
            {['instapay', 'vodafone'].map((method) => (
              <label key={method} className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="paymentMethod" checked={checkoutInfo.paymentMethod === method} onChange={() => setCheckoutInfo((prev) => ({ ...prev, paymentMethod: method }))} className="w-5 h-5 accent-[#DB4444]" />
                <span>{method === 'instapay' ? 'InstaPay (Demo)' : 'Vodafone Cash (Demo)'}</span>
              </label>
            ))}
          </div>

          {transferMethod && (
            <section className="rounded-2xl border border-[#DB4444]/30 bg-[#FFF8F8] dark:bg-[#1a1010] p-5 space-y-4">
              <div>
                <p className="text-lg font-semibold text-[#DB4444]">Transfer instructions</p>
                <p className="text-sm text-black/70 dark:text-white/70 mt-1">
                  Selected method: <strong>{methodLabel}</strong>
                </p>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#111118] border border-black/10 dark:border-white/10 p-4 space-y-2">
                <p className="text-sm text-black/60 dark:text-white/60">Demo payment account — do not transfer money</p>
                <p className="text-2xl font-bold tracking-wide text-[#DB4444]">{selectedTransferNumber || 'Not configured yet'}</p>
                <p className="text-sm text-black/60 dark:text-white/60">For testing, upload a sample receipt without any real financial or personal information and enter a demo reference.</p>
              </div>

              <label className="block">
                <span className="block text-sm font-medium mb-2">Transfer reference / transaction note</span>
                <input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Example: DEMO-123456"
                  maxLength={120}
                  className="block w-full border border-black/20 dark:border-white/20 rounded-xl px-4 py-3 bg-white dark:bg-[#111118] outline-none focus:ring-2 focus:ring-[#DB4444]"
                />
              </label>

              <label className="block">
                <span className="block text-sm font-medium mb-2">Upload payment proof</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleProofChange} className="block w-full text-sm" />
              </label>

              {proofName && (
                <div className="rounded-xl border border-black/10 dark:border-white/10 p-3 bg-white dark:bg-[#111118] space-y-3">
                  <p className="text-sm"><strong>Selected file:</strong> {proofName}</p>
                  {proofImage && <img src={proofImage} alt="Payment proof preview" className="max-h-48 rounded-lg border border-black/10 dark:border-white/10" />}
                </div>
              )}

              <p className="text-sm text-black/70 dark:text-white/70">
                Your order will be created immediately with the status <strong>Under Review</strong>.
                After the admin reviews it, you will receive a message with the delivery time.
              </p>
            </section>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <input type="text" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder={t.cart.couponPlaceholder} className="flex-1 min-w-[180px] border border-black/40 dark:border-white/40 rounded px-4 py-3 bg-transparent outline-none" />
            <button type="button" onClick={() => applyCoupon(coupon)} className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-8 py-3 rounded transition-colors cursor-pointer">{t.cart.applyCoupon}</button>
          </div>

          <button type="submit" disabled={busy} className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-12 py-4 rounded w-fit transition-colors cursor-pointer disabled:opacity-60">
            {busy ? 'Submitting…' : t.checkout.placeOrder}
          </button>
        </div>
      </form>
    </div>
  );
}
