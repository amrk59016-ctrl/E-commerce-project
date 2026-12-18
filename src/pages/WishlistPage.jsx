import { Link } from 'react-router-dom';
import { products } from '../data/products';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SectionHeader from '../components/SectionHeader';

export default function WishlistPage() {
  const { t, wishlist, moveAllWishlistToCart } = useApp();
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const justForYou = products.filter((p) => !wishlist.includes(p.id)).slice(0, 4);

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <h1 className="text-xl font-medium">
          {t.wishlist.title} ({wishlistProducts.length})
        </h1>
        {wishlistProducts.length > 0 && (
          <button
            onClick={moveAllWishlistToCart}
            className="border border-black/40 dark:border-white/40 px-8 py-3 rounded font-medium hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
          >
            {t.wishlist.moveAll}
          </button>
        )}
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="text-center py-12 mb-12 border border-dashed border-black/20 dark:border-white/20 rounded">
          <p className="text-black/60 dark:text-white/60 mb-4">{t.wishlist.empty}</p>
          <Link to="/" className="text-[#DB4444] underline font-medium">
            {t.cart.continueShopping}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 mb-20">
          {wishlistProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      <SectionHeader
        tag={t.wishlist.justForYou}
        title=""
        rightSlot={
          <Link
            to="/"
            className="border border-black/40 dark:border-white/40 px-8 py-3 rounded font-medium hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
          >
            {t.wishlist.seeAll}
          </Link>
        }
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
        {justForYou.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
