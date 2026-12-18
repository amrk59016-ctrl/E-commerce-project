import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  Smartphone,
  Monitor,
  Watch,
  Camera,
  Headphones,
  Gamepad2,
  Truck,
  Headset,
  ShieldCheck,
} from 'lucide-react';
import { categories } from '../data/products';
import { heroSlides, matchesCategory, getFlashOffers, getFlashWindow, getBestSellingProducts, featuredProductIds } from '../data/homeCatalog';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SectionHeader from '../components/SectionHeader';

const categoryIconMap = {
  Smartphone,
  Monitor,
  Watch,
  Camera,
  Headphones,
  Gamepad2,
};

function getVisibleFlashCount() {
  if (window.matchMedia('(min-width: 1024px)').matches) return 4;
  if (window.matchMedia('(min-width: 640px)').matches) return 2;
  return 1;
}

export default function HomePage() {
  const { products, lang, t, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory } = useApp();
  useEffect(()=>{if(selectedCategory!=='all'||searchQuery.trim())requestAnimationFrame(()=>document.getElementById('filter-results')?.scrollIntoView({behavior:'smooth'}));},[selectedCategory,searchQuery]);
  const [flashOffset, setFlashOffset] = useState(0);
  const [showAllFlash, setShowAllFlash] = useState(false);
  const [flashCount, setFlashCount] = useState(getVisibleFlashCount);
  useEffect(() => {
    const update = () => setFlashCount(getVisibleFlashCount());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const [activeSlide, setActiveSlide] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);
  const [hoveringSlider, setHoveringSlider] = useState(false);
  const [focusInsideSlider, setFocusInsideSlider] = useState(false);
  const slide = heroSlides[activeSlide];
  const slideTitle = lang === 'ar' ? slide.titleAr : slide.titleEn;
  const slideSubtitle = lang === 'ar' ? slide.subtitleAr : slide.subtitleEn;
  const slideHasProduct = products.some(p => p.id === slide.id);
  const moveSlide = direction => setActiveSlide(i => (i + direction + heroSlides.length) % heroSlides.length);
  useEffect(() => {
    if (slidePaused || hoveringSlider || focusInsideSlider || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setActiveSlide(i => (i + 1) % heroSlides.length), 5000);
    return () => clearTimeout(timer);
  }, [activeSlide, slidePaused, hoveringSlider, focusInsideSlider]);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [showAllBest, setShowAllBest] = useState(false);
  const openCategory = category => { setSearchQuery(''); setSelectedCategory(category); requestAnimationFrame(() => document.getElementById('filter-results')?.scrollIntoView({behavior:'smooth'})); };
  const [secondsLeft, setSecondsLeft] = useState(3 * 86400 + 23 * 3600 + 19 * 60 + 56);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const days = String(Math.floor(secondsLeft / 86400)).padStart(2, '0');
  const hours = String(Math.floor((secondsLeft % 86400) / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  const isFiltering = searchQuery.trim().length > 0 || selectedCategory !== 'all';

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !searchQuery.trim() ||
      p.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.nameAr || '').includes(searchQuery);
    const matchesCat = matchesCategory(p, selectedCategory);
    return matchesSearch && matchesCat;
  });

  const flashProducts = getFlashOffers(products);
  const { start: flashStart, lastOffset: flashLast, visible: flashVisible } = getFlashWindow(flashProducts, flashOffset, flashCount);
  const flashDisplayed = showAllFlash ? flashProducts : flashVisible;
  const canFlashPrev = !showAllFlash && flashStart > 0;
  const canFlashNext = !showAllFlash && flashStart < flashLast;
  const moveFlash = direction => setFlashOffset(Math.max(0, Math.min(flashLast, flashStart + direction)));
  useEffect(() => { setFlashOffset(offset => Math.min(offset, flashLast)); }, [flashLast]);
  const bestSellingProducts = getBestSellingProducts(products);
  const bestDisplayed = showAllBest ? bestSellingProducts : bestSellingProducts.slice(0,4);
  const exploreProducts = showAllProducts
    ? products
    : products.filter((p) => p.section === 'explore');

  const featuredLink = (key, className, label = t.shopNowSpaced) => {
    const id = featuredProductIds[key];
    return products.some(p => p.id === id) ? <Link to={`/product/${id}`} className={className}>{label}</Link> : <span className="text-sm text-white/70">{lang === 'ar' ? 'المنتج غير متاح حالياً' : 'Product currently unavailable'}</span>;
  };

  const ArrowDir = lang === 'ar' ? ArrowLeft : ArrowRight;
  const ChevronDir = lang === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div className="max-w-[1170px] mx-auto px-4">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-16">
        {/* Sidebar Categories */}
        <aside className="lg:col-span-3 pt-8 lg:pe-6 lg:border-e border-black/10 dark:border-white/10">
          <ul className="flex lg:flex-col gap-3 overflow-x-auto pb-2 lg:pb-0 text-sm sm:text-base">
            {t.sidebarCategories.map((cat) => (
              <li key={cat.label} className="shrink-0">
                <button
                  onClick={() =>
                    setSelectedCategory((prev) => (prev === cat.key ? 'all' : cat.key))
                  }
                  aria-pressed={selectedCategory === cat.key}
                  className={`w-full flex items-center justify-between gap-2 text-start hover:text-[#DB4444] transition-colors cursor-pointer ${
                    selectedCategory === cat.key ? 'text-[#DB4444] font-semibold' : ''
                  }`}
                >
                  <span>{cat.label}</span>
                  {cat.hasArrow && <ChevronDir className="w-4 h-4 hidden lg:block" />}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Hero Banner */}
        <div className="lg:col-span-9 pt-6 lg:pt-8">
          <div
            className="relative bg-black text-[#FAFAFA] rounded overflow-hidden min-h-[344px] flex flex-col md:flex-row items-center justify-between px-8 sm:px-14 pt-10 pb-16"
            role="region"
            aria-roledescription="carousel"
            aria-label={lang === 'ar' ? 'العروض' : 'Featured products'}
            onMouseEnter={() => setHoveringSlider(true)}
            onMouseLeave={() => setHoveringSlider(false)}
            onFocus={() => setFocusInsideSlider(true)}
            onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusInsideSlider(false); }}
          >
            <div className="z-10 flex flex-col gap-5 max-w-sm md:w-[46%] shrink-0">
              <div className="flex items-center gap-4 min-h-12">
                {slide.logo && <img src={slide.logo} alt="Apple" className="w-10 h-12 object-contain" />}
                <span className="text-base">{slideSubtitle}</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-5xl font-semibold leading-tight tracking-wide">{slideTitle}</h1>
              {slideHasProduct ? (
                <Link to={`/product/${slide.id}`} className="inline-flex items-center gap-2 text-base font-medium border-b border-white pb-1 w-fit hover:text-[#DB4444] hover:border-[#DB4444] transition-colors">
                  <span>{t.shopNowSpaced}</span><ArrowDir className="w-5 h-5" />
                </Link>
              ) : (
                <span className="text-sm text-white/70">{lang === 'ar' ? 'المنتج غير متاح حالياً' : 'Product currently unavailable'}</span>
              )}
            </div>
            <img key={slide.id} src={slide.image} alt={slideSubtitle} className="w-full md:w-[54%] h-[240px] md:h-[300px] object-contain mt-6 md:mt-0" />
            <button type="button" onClick={() => moveSlide(-1)} aria-label={lang === 'ar' ? 'العرض السابق' : 'Previous slide'} className="absolute start-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-white/10 hover:bg-[#DB4444] cursor-pointer z-20"><ChevronDir className="w-5 h-5 rotate-180" /></button>
            <button type="button" onClick={() => moveSlide(1)} aria-label={lang === 'ar' ? 'العرض التالي' : 'Next slide'} className="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-white/10 hover:bg-[#DB4444] cursor-pointer z-20"><ChevronDir className="w-5 h-5" /></button>
            <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-2.5">
              {heroSlides.map((item, index) => (
                <button key={item.id} type="button" onClick={() => setActiveSlide(index)} aria-label={`${lang === 'ar' ? 'عرض' : 'Slide'} ${index + 1}`} aria-current={index === activeSlide ? 'true' : undefined} className={`w-3 h-3 rounded-full cursor-pointer transition-colors ${index === activeSlide ? 'bg-[#DB4444] ring-2 ring-white' : 'bg-white/40 hover:bg-white/80'}`} />
              ))}
              <button type="button" onClick={() => setSlidePaused(p => !p)} aria-label={slidePaused ? (lang === 'ar' ? 'تشغيل العروض' : 'Play slides') : (lang === 'ar' ? 'إيقاف العروض' : 'Pause slides')} className="ms-2 w-7 h-7 text-sm rounded bg-white/10 hover:bg-white/25 cursor-pointer">{slidePaused ? '▶' : 'Ⅱ'}</button>
            </div>
          </div>
        </div>
      </section>

      {/* Active Search / Category Filter Results */}
      {isFiltering && (
        <section id="filter-results" className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-2xl font-semibold">
              {lang === 'ar'
                ? `نتائج البحث (${filteredProducts.length})`
                : `Filtered Results (${filteredProducts.length})`}
            </h2>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="text-sm text-[#DB4444] underline cursor-pointer"
            >
              {lang === 'ar' ? 'مسح الفلتر' : 'Clear Filter'}
            </button>
          </div>
          {filteredProducts.length === 0 ? (
            <p className="text-black/60 dark:text-white/60 py-10 text-center">
              {lang === 'ar' ? 'لا توجد منتجات مطابقة.' : 'No matching products found.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Flash Sales */}
      <section id="flash-sales" className="mb-16 pb-14 border-b border-black/10 dark:border-white/10 scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div className="flex flex-wrap items-end gap-8 sm:gap-16">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <span className="w-5 h-10 rounded bg-[#DB4444] inline-block" />
                <span className="text-[#DB4444] font-semibold">{t.sections.todays}</span>
              </div>
              <h2 className="font-heading text-2xl sm:text-4xl font-semibold">
                {t.sections.flashSales}
              </h2>
            </div>

            {/* Countdown */}
            <div className="flex items-center gap-3 sm:gap-4" dir="ltr">
              {[
                { label: t.sections.days, val: days },
                { label: t.sections.hours, val: hours },
                { label: t.sections.minutes, val: minutes },
                { label: t.sections.seconds, val: seconds },
              ].map((item, i) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <span className="text-xs font-medium">{item.label}</span>
                    <span className="font-heading text-2xl sm:text-3xl font-bold">{item.val}</span>
                  </div>
                  {i < 3 && <span className="text-[#E07575] text-2xl font-bold mt-3">:</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={lang === 'ar' ? 'العروض السابقة' : 'Previous offers'}
              aria-controls="flash-products"
              disabled={!canFlashPrev}
              onClick={() => moveFlash(-1)}
              className="w-11 h-11 rounded-full bg-[#F5F5F5] dark:bg-[#1a1a22] flex items-center justify-center enabled:hover:bg-[#DB4444] enabled:hover:text-white transition-colors enabled:cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {lang === 'ar' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
            </button>
            <button
              type="button"
              aria-label={lang === 'ar' ? 'العروض التالية' : 'Next offers'}
              aria-controls="flash-products"
              disabled={!canFlashNext}
              onClick={() => moveFlash(1)}
              className="w-11 h-11 rounded-full bg-[#F5F5F5] dark:bg-[#1a1a22] flex items-center justify-center enabled:hover:bg-[#DB4444] enabled:hover:text-white transition-colors enabled:cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {lang === 'ar' ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div id="flash-products" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 pb-3">
          {flashDisplayed.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {flashProducts.length === 0 && (
            <p className="col-span-full text-center py-8 text-black/60 dark:text-white/60">
              {lang === 'ar' ? 'لا توجد عروض حالياً.' : 'No offers available right now.'}
            </p>
          )}
        </div>

        {flashProducts.length > 0 && (
          <p className="text-sm text-center text-black/60 dark:text-white/60 mt-3" aria-live="polite">
            {lang === 'ar'
              ? `عرض ${showAllFlash ? 1 : flashStart + 1}–${showAllFlash ? flashProducts.length : flashStart + flashDisplayed.length} من ${flashProducts.length}`
              : `Showing ${showAllFlash ? 1 : flashStart + 1}–${showAllFlash ? flashProducts.length : flashStart + flashDisplayed.length} of ${flashProducts.length} offers`}
          </p>
        )}

        {flashProducts.length > flashCount && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              aria-expanded={showAllFlash}
              aria-controls="flash-products"
              onClick={() => { setShowAllFlash(value => !value); setFlashOffset(0); }}
              className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-12 py-4 rounded transition-colors cursor-pointer"
            >
              {showAllFlash ? (lang === 'ar' ? 'عرض أقل' : 'Show Less') : t.sections.viewAllProducts}
            </button>
          </div>
        )}
      </section>

      {/* Browse By Category */}
      <section className="mb-16 pb-14 border-b border-black/10 dark:border-white/10">
        <SectionHeader tag={t.sections.categories} title={t.sections.browseByCategory} />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          {categories.map((cat) => {
            const Icon = categoryIconMap[cat.icon] || Smartphone;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() =>
                  setSelectedCategory((prev) => (prev === cat.id ? 'all' : cat.id))
                }
                className={`h-36 rounded border flex flex-col items-center justify-center gap-4 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#DB4444] text-white border-[#DB4444]'
                    : 'border-black/25 dark:border-white/20 hover:bg-[#DB4444] hover:text-white hover:border-[#DB4444]'
                }`}
              >
                <Icon className="w-11 h-11 stroke-[1.5]" />
                <span className="text-sm sm:text-base font-medium">
                  {lang === 'ar' ? cat.nameAr : cat.nameEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Best Selling Products */}
      <section className="mb-16">
        <SectionHeader
          tag={t.sections.thisMonth}
          title={t.sections.bestSelling}
          rightSlot={
            <button
              type="button" aria-expanded={showAllBest} aria-controls="best-selling-products" disabled={bestSellingProducts.length <= 4} onClick={() => setShowAllBest(v => !v)}
              className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-10 py-3.5 rounded transition-colors enabled:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {showAllBest ? (lang === 'ar' ? 'عرض أقل' : 'Show Less') : t.sections.viewAll}
            </button>
          }
        />
        <div id="best-selling-products" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {bestDisplayed.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Music Experience Banner */}
      <section className="mb-20 bg-black text-[#FAFAFA] rounded overflow-hidden px-8 sm:px-14 py-12 grid grid-cols-1 lg:grid-cols-2 items-center gap-8">
        <div className="flex flex-col gap-7">
          <span className="text-[#00FF66] font-semibold text-base">{t.musicBanner.tag}</span>
          <h2 className="font-heading text-3xl sm:text-5xl font-semibold leading-tight">
            {t.musicBanner.title}
          </h2>
          <div className="flex items-center gap-4 flex-wrap" dir="ltr">
            {[
              { val: hours, label: t.sections.hours },
              { val: days, label: t.sections.days },
              { val: minutes, label: t.sections.minutes },
              { val: seconds, label: t.sections.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="w-16 h-16 rounded-full bg-white text-black flex flex-col items-center justify-center"
              >
                <span className="font-semibold text-base leading-none">{item.val}</span>
                <span className="text-[11px]">{item.label}</span>
              </div>
            ))}
          </div>
          {featuredLink('music', 'bg-[#00FF66] hover:bg-[#00e05a] text-black font-semibold px-12 py-4 rounded w-fit transition-colors', t.sections.buyNow)} 
        </div>

        <div className="relative flex items-center justify-center">
          <div className="absolute w-72 h-72 rounded-full bg-white/20 blur-3xl pointer-events-none" />
          <img
            src="/assets/imgJblBoombox2Hero020X111.png"
            alt="JBL Boombox"
            className="relative max-h-[320px] object-contain"
          />
        </div>
      </section>

      {/* Explore Our Products */}
      <section id="explore-products" className="mb-20 scroll-mt-24">
        <SectionHeader tag={t.sections.ourProducts} title={t.sections.exploreProducts} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {exploreProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <button
            onClick={() => setShowAllProducts((s) => !s)}
            className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-12 py-4 rounded transition-colors cursor-pointer"
          >
            {showAllProducts
              ? lang === 'ar'
                ? 'عرض أقل'
                : 'Show Less'
              : t.sections.viewAllProducts}
          </button>
        </div>
      </section>

      {/* New Arrival Bento Grid */}
      <section className="mb-24">
        <SectionHeader tag={t.sections.featured} title={t.sections.newArrival} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          {/* PS5 */}
          <div className="relative bg-black text-white rounded overflow-hidden min-h-[540px] flex items-end p-8">
            <img
              src="/assets/imgPs5SlimGoedkopePlaystationLarge1.png"
              alt="PlayStation 5"
              className="absolute inset-x-0 bottom-0 mx-auto max-h-[460px] object-contain"
            />
            <div className="relative z-10 max-w-xs flex flex-col gap-3 bg-black/40 backdrop-blur-xs p-3 rounded">
              <h3 className="font-heading text-2xl font-semibold">{t.newArrival.ps5Title}</h3>
              <p className="text-sm text-white/80">{t.newArrival.ps5Desc}</p>
              {featuredLink('ps5', 'underline underline-offset-4 font-medium w-fit hover:text-[#DB4444]', t.shopNowSpaced)} 
            </div>
          </div>

          <div className="grid grid-rows-2 gap-7">
            {/* Women's Collections */}
            <div className="relative bg-[#0D0D0D] text-white rounded overflow-hidden min-h-[256px] flex items-end p-7">
              <img
                src="/assets/imgAttractiveWomanWearingHatPosingBlackBackground1.png"
                alt="Women Collections"
                className="absolute end-0 bottom-0 h-full object-contain"
              />
              <div className="relative z-10 max-w-xs flex flex-col gap-2">
                <h3 className="font-heading text-2xl font-semibold">{t.newArrival.womenTitle}</h3>
                <p className="text-sm text-white/80">{t.newArrival.womenDesc}</p>
                <button type="button" onClick={() => openCategory('women-fashion')} className="underline underline-offset-4 font-medium w-fit hover:text-[#DB4444] cursor-pointer">{t.shopNowSpaced}</button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
              {/* Speakers */}
              <div className="relative bg-black text-white rounded overflow-hidden min-h-[256px] flex items-end p-6">
                <img
                  src="/assets/img69694768AmazonEchoPngClipartTransparentAmazonEchoPng1.png"
                  alt="Speakers"
                  className="absolute inset-0 m-auto max-h-[190px] object-contain"
                />
                <div className="relative z-10 flex flex-col gap-1.5">
                  <h3 className="font-heading text-xl font-semibold">{t.newArrival.speakersTitle}</h3>
                  <p className="text-xs text-white/80">{t.newArrival.speakersDesc}</p>
                  {featuredLink('speakers', 'underline underline-offset-4 text-sm font-medium w-fit hover:text-[#DB4444]', t.shopNowSpaced)} 
                </div>
              </div>

              {/* Perfume */}
              <div className="relative bg-black text-white rounded overflow-hidden min-h-[256px] flex items-end p-6">
                <img
                  src="/assets/img652E82Cd70Aa6522Dd785109A455904C.png"
                  alt="Perfume"
                  className="absolute inset-0 m-auto max-h-[190px] object-contain"
                />
                <div className="relative z-10 flex flex-col gap-1.5">
                  <h3 className="font-heading text-xl font-semibold">{t.newArrival.perfumeTitle}</h3>
                  <p className="text-xs text-white/80">{t.newArrival.perfumeDesc}</p>
                  {featuredLink('perfume', 'underline underline-offset-4 text-sm font-medium w-fit hover:text-[#DB4444]', t.shopNowSpaced)} 
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Features */}
      <section className="mb-14 grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
        {[
          { icon: Truck, title: t.services.deliveryTitle, desc: t.services.deliveryDesc },
          { icon: Headset, title: t.services.supportTitle, desc: t.services.supportDesc },
          { icon: ShieldCheck, title: t.services.guaranteeTitle, desc: t.services.guaranteeDesc },
        ].map((srv) => (
          <div key={srv.title} className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-black/15 dark:bg-white/15 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
                <srv.icon className="w-7 h-7" />
              </div>
            </div>
            <h3 className="font-semibold text-lg">{srv.title}</h3>
            <p className="text-sm text-black/70 dark:text-white/70">{srv.desc}</p>
          </div>
        ))}
      </section>

      {/* Scroll to top */}
      <div className="flex justify-end">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="w-11 h-11 rounded-full bg-[#F5F5F5] dark:bg-[#1a1a22] flex items-center justify-center hover:bg-[#DB4444] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
