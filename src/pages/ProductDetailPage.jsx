import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, Star, Truck, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SectionHeader from '../components/SectionHeader';
import { productGallery } from '../data/productGallery';

export default function ProductDetailPage() {
  const {id}=useParams();
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  const {products}=useApp();
  const product=products.find(p=>p.id===id);
  return product?<Detail key={id} product={product}/>:<div className="p-12">Product not found. <Link to="/">Home</Link></div>;
}
function Detail({product}) {
  const navigate = useNavigate();
  const { products, lang, t, addToCart, wishlist, toggleWishlist } = useApp();

  const [selectedColor,setSelectedColor]=useState(product.colors?.[0]||null);
  const [selectedSize,setSelectedSize]=useState(product.sizes?.[0]||null);
  const [failedImages,setFailedImages]=useState([]);
  const gallery=productGallery(product, selectedColor).filter(img=>!failedImages.includes(img));
  const imageFailed=img=>setFailedImages(previous=>previous.includes(img)?previous:[...previous,img]);
  const [index,setIndex]=useState(0);
  const activeIndex=index<gallery.length?index:0;
  const activeImage=gallery[activeIndex];
  const [qty,setQty]=useState(1);
  const [zoom,setZoom]=useState(false);

  const isWishlisted = wishlist.includes(product.id);
  const title = lang === 'ar' ? product.nameAr : product.nameEn;
  const desc = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
  const related = [...products.filter(p=>p.id!==product.id&&p.category===product.category),...products.filter(p=>p.id!==product.id&&p.category!==product.category)].slice(0,4);

  const handleBuyNow = () => {
    if(!addToCart(product.id, qty, selectedColor, selectedSize))return;
    navigate('/checkout');
  };

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-10">
        <Link to="/" className="hover:text-black dark:hover:text-white">
          {t.nav.home}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-24">
        {/* Thumbnails */}
        <div className="lg:col-span-2 flex lg:flex-col gap-4 order-2 lg:order-1 overflow-x-auto">
          {gallery.map((img, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Photo ${i+1}`} aria-pressed={activeIndex===i}
              className={`bg-[#F5F5F5] dark:bg-[#181820] rounded p-3 h-28 min-w-[100px] flex items-center justify-center border-2 transition-colors cursor-pointer ${
                activeIndex === i ? 'border-[#DB4444]' : 'border-transparent'
              }`}
            >
              <img src={img} onError={()=>imageFailed(img)} alt={`${title} – photo ${i+1}`} className="max-h-full object-contain" />
            </button>
          ))}
        </div>

        {/* Main Image */}
        <div className="relative lg:col-span-5 bg-[#F5F5F5] dark:bg-[#181820] rounded flex flex-col items-center justify-center p-10 min-h-[420px] order-1 lg:order-2">
          {activeImage ? <button onClick={()=>setZoom(true)} aria-label="Zoom image"><img src={activeImage} onError={()=>{imageFailed(activeImage);setZoom(false);}} alt={title} className="max-h-[380px] object-contain cursor-zoom-in" /></button> : <p>{lang==='ar'?'لا توجد صور لهذا اللون':'No photos for this color yet.'}</p>}
          {gallery.length>1 && <><button type="button" aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white text-black shadow p-2" onClick={()=>setIndex((activeIndex+gallery.length-1)%gallery.length)}><ChevronLeft size={20}/></button><button type="button" aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white text-black shadow p-2" onClick={()=>setIndex((activeIndex+1)%gallery.length)}><ChevronRight size={20}/></button><p className="mt-3 text-sm opacity-70">{activeIndex+1} / {gallery.length}</p></>}
          {gallery.length===1 && <p className="mt-3 text-xs opacity-70">{lang==='ar'?'صورة واحدة متاحة حاليًا':'One photo currently available'}</p>}
        </div>

        {/* Details */}
        <div className="lg:col-span-5 flex flex-col gap-5 order-3">
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold">{title}</h1>

          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1 text-[#FFAD33]">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className="w-4 h-4"
                  fill={s <= Math.round(product.rating) ? 'currentColor' : 'none'}
                />
              ))}
            </div>
            <span className="text-black/50 dark:text-white/50">
              ({product.reviews} {t.productDetail.reviews})
            </span>
            <span className="text-black/30 dark:text-white/30">|</span>
            <span className="text-[#00FF66] font-medium">{product.inStock?t.productDetail.inStock:"Out of stock"}</span>
          </div>

          <p className="font-heading text-2xl font-medium">${product.price.toFixed(2)}</p>
          <p className="text-sm text-black/80 dark:text-white/75 leading-relaxed pb-5 border-b border-black/15 dark:border-white/15">
            {desc}
          </p>

          {/* Colours */}
          {product.colors?.length>0 && (
            <div className="flex items-center gap-4">
              <span className="text-lg">{t.productDetail.colours}</span>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => {setSelectedColor(c);setIndex(0);setZoom(false)}}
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

          {/* Sizes */}
          {product.sizes?.length>0 && <div className="flex items-center gap-4 flex-wrap">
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

          }
          {/* Quantity & Buy Now */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center border border-black/30 dark:border-white/30 rounded overflow-hidden">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-10 h-11 flex items-center justify-center hover:bg-[#DB4444] hover:text-white transition-colors cursor-pointer"
                aria-label="Decrease"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-14 text-center font-medium">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(99,q + 1))}
                className="w-10 h-11 flex items-center justify-center bg-[#DB4444] text-white hover:bg-[#c03939] transition-colors cursor-pointer"
                aria-label="Increase"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleBuyNow} disabled={!product.inStock}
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

          {/* Delivery Info Box */}
          <div className="border border-black/25 dark:border-white/25 rounded mt-3 divide-y divide-black/20 dark:divide-white/20">
            <div className="p-4 flex items-center gap-4">
              <Truck className="w-8 h-8 shrink-0" />
              <div>
                <p className="font-medium text-base">{t.productDetail.freeDelivery}</p>
                <p className="text-xs text-black/70 dark:text-white/70 underline">
                  {t.productDetail.freeDeliveryDesc}
                </p>
              </div>
            </div>
            <div className="p-4 flex items-center gap-4">
              <RefreshCw className="w-8 h-8 shrink-0" />
              <div>
                <p className="font-medium text-base">{t.productDetail.returnDelivery}</p>
                <p className="text-xs text-black/70 dark:text-white/70">
                  {t.productDetail.returnDeliveryDesc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {zoom&&<div role="dialog" className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center" onClick={()=>setZoom(false)}><button className="absolute top-6 right-6 text-white text-3xl" aria-label="Close">×</button><img src={activeImage} onError={()=>{imageFailed(activeImage);setZoom(false);}} alt={title} className="max-w-[90vw] max-h-[90vh] object-contain"/></div>}
      <button disabled={!product.inStock} onClick={()=>addToCart(product.id,qty,selectedColor,selectedSize)} className="mb-8 bg-[#DB4444] text-white rounded px-8 py-3">{t.sections.addToCart}</button>
      {/* Related Items */}
      <SectionHeader tag={t.productDetail.relatedItem} title="" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
        {related.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
