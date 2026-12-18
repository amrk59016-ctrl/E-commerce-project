import { Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProductCard({ product }) {
  const { lang, t, addToCart, wishlist, toggleWishlist } = useApp();
  const navigate = useNavigate();
  const isWishlisted = wishlist.includes(product.id);
  const title = lang === 'ar' ? product.nameAr : product.nameEn;

  return (
    <div className="group flex flex-col gap-3">
      <div className="relative bg-[#F5F5F5] dark:bg-[#181820] rounded h-62.5 flex items-center justify-center p-6 overflow-hidden transition-colors">

        {product.discount && (
          <span className="absolute top-3 start-3 bg-[#DB4444] text-white text-xs font-medium px-3 py-1 rounded">
            -{product.discount}%
          </span>
        )}

        {!product.discount && product.isNew && (
          <span className="absolute top-3 start-3 bg-[#00FF66] text-black text-xs font-semibold px-3 py-1 rounded">
            {t.sections.newBadge}
          </span>
        )}

        <div className="absolute top-3 end-3 flex flex-col gap-2 z-10">
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label="Wishlist"
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
              isWishlisted
                ? 'bg-[#DB4444] text-white'
                : 'bg-white dark:bg-[#262632] text-black dark:text-white hover:bg-[#DB4444] hover:text-white'
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={isWishlisted ? 'currentColor' : 'none'}
            />
          </button>

          <Link
            to={`/product/${product.id}`}
            aria-label="View Product"
            className="w-8 h-8 rounded-full bg-white dark:bg-[#262632] text-black dark:text-white flex items-center justify-center shadow-sm hover:bg-[#DB4444] hover:text-white transition-colors"
          >
            <Eye className="w-4 h-4" />
          </Link>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="w-full h-full flex items-center justify-center"
        >
          <img
            src={product.image}
            alt={title}
            className="max-h-42.5 max-w-45 object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Hover Add To Cart */}

        <button
          onClick={() =>
            product.sizes?.length || product.colors?.length > 1
              ? navigate(`/product/${product.id}`)
              : addToCart(product.id, 1)
          }
          disabled={!product.inStock}
          className="absolute bottom-0 inset-x-0 bg-black text-white text-sm font-medium py-2.5 text-center translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 max-sm:translate-y-0 transition-transform duration-200 cursor-pointer"
        >
          {product.inStock
            ? t.sections.addToCart
            : 'Out of stock'}
        </button>
      </div>

      {/* Info */}

      <div className="flex flex-col gap-1.5">
        <Link
          to={`/product/${product.id}`}
          className="font-medium text-base text-black dark:text-white hover:text-[#DB4444] transition-colors line-clamp-1"
        >
          {title}
        </Link>

        <div className="flex items-center gap-3 text-base font-medium">
          <span className="text-[#DB4444]">
            ${product.price}
          </span>

          {product.oldPrice && (
            <span className="text-black/50 dark:text-white/40 line-through">
              ${product.oldPrice}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 text-[#FFAD33]">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className="w-4 h-4"
                fill={
                  star <= Math.round(product.rating)
                    ? 'currentColor'
                    : 'none'
                }
              />
            ))}
          </div>

          <span className="text-xs font-semibold text-black/50 dark:text-white/50">
            ({product.reviews})
          </span>
        </div>

        {product.colors && product.colors.length > 0 && (
          <div className="flex items-center gap-2 pt-1">
            {product.colors.map((c) => (
              <span
                key={c}
                className="w-4 h-4 rounded-full border border-black/20 dark:border-white/30"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}