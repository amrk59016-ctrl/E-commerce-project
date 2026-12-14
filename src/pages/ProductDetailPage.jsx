import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, Star, Truck, RefreshCw } from 'lucide-react';
import { products } from '../data/products';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SectionHeader from '../components/SectionHeader';
import NotFoundPage from './NotFoundPage';

export default function ProductDetailPage() {
  // the id comes from the link, example: /product/canon-eos-camera -> id = "canon-eos-camera"
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, t, addToCart, wishlist, toggleWishlist } = useApp();

  // find the product that has this id
  const product = products.find((p) => p.id === id);

  // what the user chose on the page
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('M');
  const [qty, setQty] = useState(1);

  // when we open another product (from "Related Item"), start fresh and go to the top
  useEffect(() => {
    setActiveImage(0);
    setSelectedColor(product && product.colors ? product.colors[0] : '');
    setSelectedSize('M');
    setQty(1);
    window.scrollTo(0, 0);
  }, [id]);

  // wrong id in the link -> show the 404 page
  if (!product) {
    return <NotFoundPage />;
  }

  // some products have a gallery, the others use the same photo 4 times
  const gallery = product.gallery ? product.gallery.slice(0, 4) : [product.image, product.image, product.image, product.image];

  const isWishlisted = wishlist.includes(product.id);
  const title = lang === 'ar' ? product.nameAr : product.nameEn;
  const desc = lang === 'ar' ? product.descriptionAr : product.descriptionEn;

  // related = same category, not the same product, only 4
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  function decrease() {
    if (qty > 1) {
      setQty(qty - 1);
    }
  }

  function increase() {
    setQty(qty + 1);
  }

  function handleBuyNow() {
    addToCart(product.id, qty);
    navigate('/checkout');
  }

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      {/* Breadcrumb: Home / Products / product name */}
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-10">
        <Link to="/" className="hover:text-black dark:hover:text-white">
          {t.nav.home}
        </Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-black dark:hover:text-white">
          {t.productsPage.title}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-24">
        {/* Small photos */}
        <div className="lg:col-span-2 flex lg:flex-col gap-4 order-2 lg:order-1 overflow-x-auto">
          {gallery.map((img, index) => (
            <button
              key={index}
              onClick={() => setActiveImage(index)}
              className={`bg-[#F5F5F5] dark:bg-[#181820] rounded p-3 h-28 min-w-[100px] flex items-center justify-center border-2 transition-colors cursor-pointer ${
                activeImage === index ? 'border-[#DB4444]' : 'border-transparent'
              }`}
            >
              <img src={img} alt={title} className="max-h-full object-contain" />
            </button>
          ))}
        </div>

        {/* Big photo */}
        <div className="lg:col-span-5 bg-[#F5F5F5] dark:bg-[#181820] rounded flex items-center justify-center p-10 min-h-[420px] order-1 lg:order-2">
          <img src={gallery[activeImage]} alt={title} className="max-h-[380px] object-contain" />
        </div>

        {/* Product info */}
        <div className="lg:col-span-5 flex flex-col gap-5 order-3">
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold">{title}</h1>

          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1 text-[#FFAD33]">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-4 h-4" fill={s <= Math.round(product.rating) ? 'currentColor' : 'none'} />
              ))}
            </div>
            <span className="text-black/50 dark:text-white/50">
              ({product.reviews} {t.productDetail.reviews})
            </span>
            <span className="text-black/30 dark:text-white/30">|</span>
            <span className="text-[#00FF66] font-medium">{t.productDetail.inStock}</span>
          </div>

          <div className="flex items-center gap-4">
            <p className="font-heading text-2xl font-medium">${product.price.toFixed(2)}</p>
            {product.oldPrice && <p className="text-black/40 dark:text-white/40 line-through">${product.oldPrice.toFixed(2)}</p>}
          </div>

          <p className="text-sm text-black/80 dark:text-white/75 leading-relaxed pb-5 border-b border-black/15 dark:border-white/15">
            {desc}
          </p>

          {/* Colours (only if the product has colors) */}
          {product.colors && (
            <div className="flex items-center gap-4">
              <span className="text-lg">{t.productDetail.colours}</span>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`w-5 h-5 rounded-full cursor-pointer ${
                      selectedColor === c ? 'ring-2 ring-offset-2 ring-black dark:ring-white' : ''
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={c}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Sizes (only if the product has sizes) */}
          {product.sizes && (
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-lg">{t.productDetail.size}</span>
              <div className="flex items-center gap-2.5">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`w-9 h-9 rounded border text-sm font-medium transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#DB4444] text-white border-[#DB4444]'
                        : 'border-black/30 dark:border-white/30 hover:border-[#DB4444]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Buy Now + Wishlist */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center border border-black/30 dark:border-white/30 rounded overflow-hidden">
              <button
                onClick={decrease}
                className="w-10 h-11 flex items-center justify-center hover:bg-[#DB4444] hover:text-white transition-colors cursor-pointer"
                aria-label="Decrease"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-14 text-center font-medium">{qty}</span>
              <button
                onClick={increase}
                className="w-10 h-11 flex items-center justify-center bg-[#DB4444] text-white hover:bg-[#c03939] transition-colors cursor-pointer"
                aria-label="Increase"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleBuyNow}
              className="flex-1 bg-[#DB4444] hover:bg-[#c03939] text-white font-medium h-11 rounded transition-colors cursor-pointer"
            >
              {t.productDetail.buyNow}
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              className={`w-11 h-11 rounded border flex items-center justify-center transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-[#DB4444] text-white border-[#DB4444]'
                  : 'border-black/30 dark:border-white/30 hover:border-[#DB4444]'
              }`}
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            onClick={() => addToCart(product.id, qty)}
            className="h-11 rounded border border-black/30 dark:border-white/30 font-medium hover:border-[#DB4444] hover:text-[#DB4444] transition-colors cursor-pointer"
          >
            {t.productDetail.addToCart}
          </button>

          {/* Delivery info box */}
          <div className="border border-black/25 dark:border-white/25 rounded mt-3 divide-y divide-black/20 dark:divide-white/20">
            <div className="p-4 flex items-center gap-4">
              <Truck className="w-8 h-8 shrink-0" />
              <div>
                <p className="font-medium text-base">{t.productDetail.freeDelivery}</p>
                <p className="text-xs text-black/70 dark:text-white/70 underline">{t.productDetail.freeDeliveryDesc}</p>
              </div>
            </div>
            <div className="p-4 flex items-center gap-4">
              <RefreshCw className="w-8 h-8 shrink-0" />
              <div>
                <p className="font-medium text-base">{t.productDetail.returnDelivery}</p>
                <p className="text-xs text-black/70 dark:text-white/70">{t.productDetail.returnDeliveryDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related products (same category) */}
      {related.length > 0 && (
        <>
          <SectionHeader tag={t.productDetail.relatedItem} title={t.productDetail.youMayLike} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
