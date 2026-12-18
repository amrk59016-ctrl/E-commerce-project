import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CartPage() {
  const {
    lang,
    t,
    cartItemsDetailed,
    cartSubtotal,
    cartTotal,
    couponDiscount,
    updateCartQty,
    removeFromCart,
    applyCoupon,
  } = useApp();

  const [coupon, setCoupon] = useState('');
  const navigate = useNavigate();

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-12">
        <Link to="/" className="hover:text-black dark:hover:text-white">
          {t.nav.home}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{t.cart.breadcrumb}</span>
      </div>

      {cartItemsDetailed.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center gap-5">
          <p className="text-xl text-black/60 dark:text-white/60">{t.cart.empty}</p>
          <Link
            to="/"
            className="bg-[#DB4444] hover:bg-[#c03939] text-white px-8 py-3.5 rounded font-medium"
          >
            {t.cart.continueShopping}
          </Link>
        </div>
      ) : (
        <>
          {/* Table */}
          <div className="overflow-x-auto mb-8">
            <table className="w-full min-w-[640px] border-separate border-spacing-y-5">
              <thead>
                <tr className="bg-white dark:bg-[#14141b] shadow-sm rounded text-start">
                  <th className="py-5 px-6 text-start font-normal">{t.cart.product}</th>
                  <th className="py-5 px-6 text-start font-normal">{t.cart.price}</th>
                  <th className="py-5 px-6 text-start font-normal">{t.cart.quantity}</th>
                  <th className="py-5 px-6 text-end font-normal">{t.cart.subtotal}</th>
                </tr>
              </thead>
              <tbody>
                {cartItemsDetailed.map(({ product, quantity, lineId, color, size, image }) => {
                  const title = lang === 'ar' ? product.nameAr : product.nameEn;
                  return (
                    <tr
                      key={lineId}
                      className="bg-white dark:bg-[#14141b] shadow-sm rounded"
                    >
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <button
                              onClick={() => removeFromCart(lineId)}
                              aria-label="Remove"
                              className="absolute -top-2 -start-2 w-5 h-5 rounded-full bg-[#DB4444] text-white flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            <img
                              src={image}
                              alt={title}
                              className="w-14 h-14 object-contain"
                            />
                          </div>
                          <Link
                            to={`/product/${product.id}`}
                            className="font-medium hover:text-[#DB4444]"
                          >
                            {title}{color&&<span className="block text-xs">Color: {color}</span>}{size&&<span className="block text-xs">Size: {size}</span>}
                          </Link>
                        </div>
                      </td>
                      <td className="py-5 px-6">${product.price}</td>
                      <td className="py-5 px-6">
                        <input
                          type="number"
                          min="1"
                          max="99"
                          value={quantity}
                          onChange={(e) =>
                            updateCartQty(lineId, parseInt(e.target.value, 10) || 1)
                          }
                          className="w-16 border border-black/30 dark:border-white/30 rounded px-2.5 py-1.5 bg-transparent text-center"
                        />
                      </td>
                      <td className="py-5 px-6 text-end font-medium">
                        ${product.price * quantity}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-16">
            <Link
              to="/"
              className="border border-black/40 dark:border-white/40 px-10 py-3.5 rounded font-medium hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
            >
              {t.cart.returnToShop}
            </Link>
            <button
              onClick={() => navigate('/checkout')}
              className="border border-black/40 dark:border-white/40 px-10 py-3.5 rounded font-medium hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
            >
              {t.checkout.proceedToPayment}
            </button>
          </div>

          {/* Coupon & Cart Total */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyCoupon(coupon);
              }}
              className="lg:col-span-6 flex flex-wrap gap-4"
            >
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder={`${t.cart.couponPlaceholder} (EXCLUSIVE10)`}
                className="flex-1 min-w-[200px] border border-black/40 dark:border-white/40 rounded px-4 py-3.5 bg-transparent outline-none"
              />
              <button
                type="submit"
                className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-10 py-3.5 rounded transition-colors cursor-pointer"
              >
                {t.cart.applyCoupon}
              </button>
            </form>

            <div className="lg:col-span-6 lg:ms-auto w-full max-w-[470px] border-2 border-black/80 dark:border-white/30 rounded p-7 flex flex-col gap-4">
              <h3 className="text-xl font-medium mb-2">{t.cart.cartTotal}</h3>
              <div className="flex justify-between pb-3 border-b border-black/15 dark:border-white/15">
                <span>{t.cart.subtotal}:</span>
                <span>${cartSubtotal}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between pb-3 border-b border-black/15 dark:border-white/15 text-[#00AA44]">
                  <span>Discount (10%):</span>
                  <span>-${cartSubtotal - cartTotal}</span>
                </div>
              )}
              <div className="flex justify-between pb-3 border-b border-black/15 dark:border-white/15">
                <span>{t.cart.shipping}:</span>
                <span>{t.cart.free}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg">
                <span>{t.cart.total}:</span>
                <span>${cartTotal}</span>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                className="mt-3 bg-[#DB4444] hover:bg-[#c03939] text-white font-medium py-4 rounded transition-colors cursor-pointer"
              >
                {t.cart.proceedCheckout}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
