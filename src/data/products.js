const originalProducts = [
  {
    id: 'havit-g92',
    nameEn: 'HAVIT HV-G92 Gamepad',
    nameAr: 'ذراع تحكم ألعاب HAVIT HV-G92',
    category: 'gaming',
    price: 120,
    oldPrice: 160,
    discount: 40,
    rating: 5,
    reviews: 88,
    image: '/assets/imgG922500X5001.png',
    section: 'flash',
    inStock: true,
    colors: ['#DB4444', '#000000'],
    descriptionEn:
      'Ergonomic wired gaming controller with dual vibration feedback, responsive triggers, and comfortable grip for long gaming sessions.',
    descriptionAr:
      'ذراع تحكم مريح للألعاب السلكية مع اهتزاز مزدوج وأزرار استجابة سريعة ومقبض مريح لجلسات اللعب الطويلة.',
  },
  {
    id: 'ak-900-keyboard',
    nameEn: 'AK-900 Wired Keyboard',
    nameAr: 'لوحة مفاتيح سلكية AK-900',
    category: 'computers',
    price: 960,
    oldPrice: 1160,
    discount: 35,
    rating: 4,
    reviews: 75,
    image: '/assets/imgAk90001500X5001.png',
    section: 'flash',
    inStock: true,
    colors: ['#000000', '#DB4444'],
    descriptionEn:
      'Mechanical RGB gaming keyboard with tactile switches, anti-ghosting keys, and durable aluminum frame.',
    descriptionAr:
      'لوحة مفاتيح ميكانيكية بإضاءة RGB ومفاتيح سريعة الاستجابة وهيكل معدني متين.',
  },
  {
    id: 'ips-gaming-monitor',
    nameEn: 'IPS LCD Gaming Monitor',
    nameAr: 'شاشة ألعاب IPS LCD',
    category: 'computers',
    price: 370,
    oldPrice: 400,
    discount: 30,
    rating: 5,
    reviews: 99,
    image: '/assets/imgG27Cq4500X5001.png',
    section: 'flash',
    inStock: true,
    colors: ['#000000'],
    descriptionEn:
      '27-inch Full HD IPS gaming monitor with 165Hz refresh rate, 1ms response time, and ultra-thin bezels.',
    descriptionAr:
      'شاشة ألعاب مقاس 27 بوصة بدقة عالية ومعدل تحديث 165 هرتز وزمن استجابة 1 مللي ثانية.',
  },
  {
    id: 'comfort-chair',
    nameEn: 'S-Series Comfort Chair',
    nameAr: 'كرسي مريح S-Series',
    category: 'home',
    price: 375,
    oldPrice: 400,
    discount: 25,
    rating: 4.5,
    reviews: 99,
    image: '/assets/imgSamMoghadamKhamsehKvmdsTrGobmUnsplash1.png',
    section: 'flash',
    inStock: true,
    colors: ['#A0BCE0', '#000000', '#DB4444'],
    descriptionEn:
      'Minimalist ergonomic chair crafted for all-day comfort in your home office or living space.',
    descriptionAr:
      'كرسي مريح بتصميم عصري يوفر دعماً ممتازاً للظهر طوال اليوم في المكتب أو المنزل.',
  },
  {
    id: 'north-coat',
    nameEn: 'The north coat',
    nameAr: 'معطف ذا نورث الشتوي',
    category: 'men-fashion',
    price: 260,
    oldPrice: 360,
    rating: 5,
    reviews: 65,
    image: '/assets/img672462Zah9D56260021000000LightTheNorthFaceXGucciCoat1.png',
    section: 'bestselling',
    inStock: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#DB4444', '#184A48'],
    descriptionEn:
      'Insulated winter puffer jacket combining warmth, lightweight comfort, and luxury streetwear style.',
    descriptionAr:
      'جاكيت شتوي مبطن يجمع بين الدفء والخفة والتصميم العصري الفاخر.',
  },
  {
    id: 'gucci-duffle-bag',
    nameEn: 'Gucci duffle bag',
    nameAr: 'حقيبة سفر غوتشي',
    category: 'women-fashion',
    price: 960,
    oldPrice: 1160,
    rating: 4.5,
    reviews: 65,
    image: '/assets/img5479539C2St87460010820000LightGucciSavoyMediumDuffleBag1.png',
    section: 'bestselling',
    inStock: true,
    colors: ['#8B5E3C', '#000000'],
    descriptionEn:
      'Medium travel duffle bag with signature monogram canvas, leather trim, and detachable shoulder strap.',
    descriptionAr:
      'حقيبة سفر فاخرة بتفاصيل جلدية أنيقة وحزام كتف قابل للإزالة.',
  },
  {
    id: 'rgb-cpu-cooler',
    nameEn: 'RGB liquid CPU Cooler',
    nameAr: 'مبرد معالج مائي RGB',
    category: 'computers',
    price: 160,
    oldPrice: 170,
    rating: 4.5,
    reviews: 65,
    image: '/assets/imgGammaxxL240Argb1500X5001.png',
    section: 'bestselling',
    inStock: true,
    colors: ['#000000'],
    descriptionEn:
      '240mm all-in-one liquid CPU cooler with addressable RGB fans and whisper-quiet pump.',
    descriptionAr:
      'مبرد مائي للمعالج مقاس 240 مم بمراوح إضاءة RGB وأداء هادئ وممتاز.',
  },
  {
    id: 'small-bookshelf',
    nameEn: 'Small Bookshelf',
    nameAr: 'مكتبة خشبية صغيرة',
    category: 'home',
    price: 360,
    rating: 5,
    reviews: 65,
    image: '/assets/bookshelf-placeholder.svg',
    section: 'bestselling',
    inStock: true,
    colors: ['#8B5E3C', '#000000'],
    descriptionEn:
      'Compact solid wood bookshelf with clean modern lines, ideal for books, plants, and decor.',
    descriptionAr:
      'مكتبة خشبية أنيقة ومتينة بتصميم عصري تناسب الكتب والديكورات.',
  },
  {
    id: 'breed-dog-food',
    nameEn: 'Breed Dry Dog Food',
    nameAr: 'طعام جاف للكلاب Breed',
    category: 'pets',
    price: 100,
    rating: 3,
    reviews: 35,
    image: '/assets/img71RdoeXxtrL1.png',
    section: 'explore',
    inStock: true,
    descriptionEn:
      'Balanced dry nutrition for adult dogs with real chicken, vitamins, and essential minerals.',
    descriptionAr:
      'طعام جاف متوازن للكلاب البالغة غني بالبروتينات والفيتامينات الأساسية.',
  },
  {
    id: 'canon-eos-camera',
    nameEn: 'CANON EOS DSLR Camera',
    nameAr: 'كاميرا كانون EOS احترافية',
    category: 'camera',
    price: 360,
    rating: 4,
    reviews: 95,
    image: '/assets/imgEos250D03500X5001.png',
    section: 'explore',
    inStock: true,
    colors: ['#000000'],
    descriptionEn:
      '24.1MP DSLR camera with 4K video recording, fast Dual Pixel autofocus, and Wi-Fi connectivity.',
    descriptionAr:
      'كاميرا احترافية بدقة 24.1 ميجابكسل وتصوير فيديو 4K وتركيز تلقائي فائق السرعة.',
  },
  {
    id: 'asus-gaming-laptop',
    nameEn: 'ASUS FHD Gaming Laptop',
    nameAr: 'لابتوب ألعاب ASUS FHD',
    category: 'computers',
    price: 700,
    rating: 5,
    reviews: 325,
    image: '/assets/imgIdeapadGaming3I01500X5001.png',
    section: 'explore',
    inStock: true,
    colors: ['#000000'],
    descriptionEn:
      '15.6-inch Full HD 144Hz gaming laptop powered by high-speed processor and dedicated graphics.',
    descriptionAr:
      'لابتوب ألعاب بشاشة 15.6 بوصة 144 هرتز ومعالج قوي وكارت شاشة مخصص.',
  },
  {
    id: 'curology-set',
    nameEn: 'Curology Product Set',
    nameAr: 'مجموعة العناية بالبشرة Curology',
    category: 'beauty',
    price: 500,
    rating: 4,
    reviews: 145,
    image: '/assets/imgCurologyJ7PKvQrTUsMUnsplash1.png',
    section: 'explore',
    inStock: true,
    descriptionEn:
      'Complete daily skincare routine including gentle cleanser, custom formula, and rich moisturizer.',
    descriptionAr:
      'مجموعة متكاملة للعناية اليومية بالبشرة تشمل الغسول والمرطب والتركيبة المخصصة.',
  },
  {
    id: 'kids-electric-car',
    nameEn: 'Kids Electric Car',
    nameAr: 'سيارة كهربائية للأطفال',
    category: 'toys',
    price: 960,
    rating: 5,
    reviews: 65,
    isNew: true,
    image: '/assets/imgNewMercedesBenzGtrLicensedRideOnCarKidsElectricToyCar1.png',
    section: 'explore',
    inStock: true,
    colors: ['#FB1314', '#DB4444'],
    descriptionEn:
      'Licensed ride-on electric car for kids with remote control, LED headlights, and music player.',
    descriptionAr:
      'سيارة أطفال كهربائية مرخصة مزودة بريموت كنترول وإضاءة LED ومشغل موسيقى.',
  },
  {
    id: 'soccer-cleats',
    nameEn: 'Jr. Zoom Soccer Cleats',
    nameAr: 'حذاء كرة قدم Jr. Zoom',
    category: 'sports',
    price: 1160,
    rating: 5,
    reviews: 35,
    image: '/assets/imgCopaSense1.png',
    section: 'explore',
    inStock: true,
    colors: ['#EEFF61', '#DB4444'],
    sizes: ['39', '40', '41', '42', '43'],
    descriptionEn:
      'Lightweight firm-ground soccer cleats engineered for explosive speed and precision ball control.',
    descriptionAr:
      'حذاء كرة قدم خفيف الوزن مصمم للسرعة العالية والتحكم الدقيق بالكرة.',
  },
  {
    id: 'gp11-gamepad',
    nameEn: 'GP11 Shooter USB Gamepad',
    nameAr: 'ذراع تحكم GP11 Shooter USB',
    category: 'gaming',
    price: 660,
    rating: 4.5,
    reviews: 55,
    isNew: true,
    image: '/assets/imgGp11Prd31.png',
    section: 'explore',
    inStock: true,
    colors: ['#000000', '#DB4444'],
    descriptionEn:
      'Precision USB shooter gamepad with turbo mode, textured thumbsticks, and plug-and-play setup.',
    descriptionAr:
      'ذراع تحكم USB للألعاب مزود بوضع تيربو وعصا تحكم دقيقة وتوصيل مباشر.',
  },
  {
    id: 'quilted-satin-jacket',
    nameEn: 'Quilted Satin Jacket',
    nameAr: 'جاكيت ساتان مبطن',
    category: 'women-fashion',
    price: 660,
    rating: 4.5,
    reviews: 55,
    image: '/assets/img698717Z8A1X34750011000000LightReversibleQuiltedSatinJacket1.png',
    section: 'explore',
    inStock: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#184A48', '#DB4444'],
    descriptionEn:
      'Reversible quilted satin bomber jacket with ribbed cuffs and relaxed modern fit.',
    descriptionAr:
      'جاكيت ساتان مبطن قابل للارتداء على الوجهين بقصة عصرية مريحة.',
  },
  {
    id: 'havic-ps5-gamepad',
    nameEn: 'Havic HV G-92 Gamepad',
    nameAr: 'ذراع تحكم Havic HV G-92',
    category: 'gaming',
    price: 192,
    rating: 4.5,
    reviews: 150,
    image: '/assets/imgImage63.png',
    gallery: [
      '/assets/imgImage57.png',
      '/assets/imgImage58.png',
      '/assets/imgImage59.png',
      '/assets/imgImage61.png',
      '/assets/imgImage63.png',
    ],
    section: 'featured',
    inStock: true,
    colors: ['#A0BCE0', '#E07575'],
    descriptionEn:
      'PlayStation 5 Controller Skin High quality vinyl with air channel adhesive for easy bubble free install & mess free removal Pressure sensitive.',
    descriptionAr:
      'ذراع تحكم عالي الجودة بتصميم مريح وحساسات ضغط دقيقة وتوافق كامل مع منصات الألعاب.',
  },
];

export const categories = [
  { id: 'phones', nameEn: 'Phones', nameAr: 'هواتف', icon: 'Smartphone' },
  { id: 'computers', nameEn: 'Computers', nameAr: 'كمبيوتر', icon: 'Monitor' },
  { id: 'smartwatch', nameEn: 'SmartWatch', nameAr: 'ساعات ذكية', icon: 'Watch' },
  { id: 'camera', nameEn: 'Camera', nameAr: 'كاميرات', icon: 'Camera' },
  { id: 'headphones', nameEn: 'HeadPhones', nameAr: 'سماعات', icon: 'Headphones' },
  { id: 'gaming', nameEn: 'Gaming', nameAr: 'ألعاب', icon: 'Gamepad2' },
];

// Only advertise variants backed by a real product image. Admin can add additional galleries.
export const products = originalProducts.map(p => {
 const colors = p.id === 'havic-ps5-gamepad' ? ['#FFFFFF'] : p.colors?.slice(0,1);
 return {...p, discount:p.oldPrice>p.price?Math.round((p.oldPrice-p.price)/p.oldPrice*100):undefined, colors, colorImages: colors ? {[colors[0]]:p.gallery || [p.image]} : {}};
});
const additional = [
 ['iphone-14','iPhone 14 Pro','آيفون 14 برو','phones',899,'imgHeroEndframeCvklg0Xk3W6ELarge2.png'],
 ['playstation-5','PlayStation 5','بلايستيشن 5','gaming',499,'imgPs5SlimGoedkopePlaystationLarge1.png'],
 ['jbl-speaker','JBL Boombox','سماعة جي بي إل','headphones',249,'imgJblBoombox2Hero020X111.png'],
 ['echo-speaker','Amazon Echo','سماعة أمازون إيكو','headphones',79,'img69694768AmazonEchoPngClipartTransparentAmazonEchoPng1.png'],
 ['gucci-perfume','Gucci Perfume','عطر غوتشي','beauty',89,'img652E82Cd70Aa6522Dd785109A455904C.png'],
 ['smart-watch','Smart Watch (illustration)','ساعة ذكية (رسم توضيحي)','smartwatch',99,'demo-watch.svg'],
 ['wireless-headphones','Wireless Headphones (illustration)','سماعات لاسلكية (رسم توضيحي)','headphones',69,'demo-headphones.svg']
];
for(const [id,nameEn,nameAr,category,price,file] of additional){products.push({id,nameEn,nameAr,category,price,image:'/assets/'+file,section:'explore',rating:0,reviews:0,inStock:true,descriptionEn:'Product information and images can be updated by the administrator.',descriptionAr:'يمكن للأدمن تحديث بيانات المنتج وصوره.'});}
