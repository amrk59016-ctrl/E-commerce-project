const legacyFashionCategories = {
  'north-coat': 'men-fashion',
  'gucci-duffle-bag': 'women-fashion',
  'quilted-satin-jacket': 'women-fashion',
};
const electronics = new Set(['electronics', 'computers', 'phones', 'smartwatch', 'camera', 'headphones', 'gaming']);
export function matchesCategory(product, selected) {
  const category = product.category === 'fashion'
    ? (legacyFashionCategories[product.id] || 'fashion')
    : product.category;
  return selected === 'all' || category === selected || (selected === 'electronics' && electronics.has(category));
}

export const heroSlides = [
  { id: 'iphone-14', category: 'phones', image: '/assets/imgHeroEndframeCvklg0Xk3W6ELarge2.png', logo: '/assets/img1200PxAppleGrayLogo1.png', subtitleEn: 'iPhone 14 Series', subtitleAr: 'سلسلة آيفون 14', titleEn: 'Up to 10% off Voucher', titleAr: 'خصم يصل إلى 10% بالقسيمة' },
  { id: 'playstation-5', category: 'gaming', image: '/assets/imgPs5SlimGoedkopePlaystationLarge1.png', subtitleEn: 'PlayStation 5', subtitleAr: 'بلايستيشن 5', titleEn: 'A new era of gaming', titleAr: 'عصر جديد من الألعاب' },
  { id: 'jbl-speaker', category: 'headphones', image: '/assets/imgJblBoombox2Hero020X111.png', subtitleEn: 'JBL Boombox', subtitleAr: 'جي بي إل بوم بوكس', titleEn: 'Feel every beat', titleAr: 'استمتع بكل نغمة' },
  { id: 'asus-gaming-laptop', category: 'computers', image: '/assets/imgIdeapadGaming3I01500X5001.png', subtitleEn: 'Gaming Laptops', subtitleAr: 'لابتوب ألعاب', titleEn: 'Power your performance', titleAr: 'ارتقِ بأدائك' },
  { id: 'canon-eos-camera', category: 'camera', image: '/assets/imgEos250D03500X5001.png', subtitleEn: 'Canon EOS', subtitleAr: 'كانون EOS', titleEn: 'Capture every moment', titleAr: 'التقط كل لحظة' },
];

// Only use real price reductions from the current catalog (including Atlas data).
export function getFlashOffers(products) {
  const discounted = products.filter(p => Number.isFinite(p.price) && Number.isFinite(p.oldPrice) && p.price >= 0 && p.oldPrice > p.price);
  const asOffer = p => ({ ...p, discount: Math.round((p.oldPrice - p.price) / p.oldPrice * 100) });
  return [...discounted.filter(p => p.section === 'flash'), ...discounted.filter(p => p.section !== 'flash')].map(asOffer);
}

export function getFlashWindow(offers, offset, visibleCount) {
  const lastOffset = Math.max(0, offers.length - visibleCount);
  const start = Math.min(Math.max(0, offset), lastOffset);
  return { start, lastOffset, visible: offers.slice(start, start + visibleCount) };
}

// The homepage uses explicit product IDs, never an unrelated fallback.
export const featuredProductIds = Object.freeze({music:'jbl-speaker', ps5:'playstation-5', speakers:'echo-speaker', perfume:'gucci-perfume'});

// Existing catalog merchandising selections; not inferred from real order statistics.
const additionalBestIds = ['ips-gaming-monitor','canon-eos-camera','asus-gaming-laptop','gp11-gamepad'];
export function getBestSellingProducts(products) {
  const marked = products.filter(p => p.section === 'bestselling');
  const additional = additionalBestIds.map(id => products.find(p => p.id === id)).filter(p => p && !marked.some(m => m.id === p.id));
  return [...marked, ...additional];
}
