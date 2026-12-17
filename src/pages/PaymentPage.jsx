import { Link } from 'react-router-dom';

export default function PaymentPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 space-y-4">
      <h1 className="text-3xl font-bold">Payment step moved to checkout</h1>
      <p className="text-black/70 dark:text-white/70">
        You can now choose the payment method, view the transfer number, upload the payment proof,
        and place the order directly from the checkout page.
      </p>
      <Link className="inline-block bg-[#DB4444] text-white rounded-xl px-6 py-3" to="/checkout">
        Back to checkout
      </Link>
    </div>
  );
}
