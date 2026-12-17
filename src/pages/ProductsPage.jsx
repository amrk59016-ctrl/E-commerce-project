import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, PackageSearch, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

// How many products we show in one page
const PER_PAGE = 8;

// Names of the categories that have products (English + Arabic)
const categoryNames = {
  phones: { en: 'Phones', ar: 'هواتف' },
  computers: { en: 'Computers', ar: 'كمبيوتر' },
  gaming: { en: 'Gaming', ar: 'ألعاب' },
  camera: { en: 'Camera', ar: 'كاميرات' },
  headphones: { en: 'Headphones', ar: 'سماعات' },
  smartwatch: { en: 'Smart Watch', ar: 'ساعات ذكية' },
  'women-fashion': { en: "Women's Fashion", ar: 'أزياء نسائية' },
  'men-fashion': { en: "Men's Fashion", ar: 'أزياء رجالية' },
  home: { en: 'Home', ar: 'المنزل' },
  beauty: { en: 'Beauty', ar: 'تجميل' },
  toys: { en: 'Toys', ar: 'ألعاب أطفال' },
  sports: { en: 'Sports', ar: 'رياضة' },
  pets: { en: 'Pets', ar: 'حيوانات أليفة' },
};

export default function ProductsPage() {
  const { products, lang, t } = useApp();
  const text = t.productsPage;

  // search and category live in the URL, example: /products?search=game&category=gaming
  // so any page can send the user here with a ready filter
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || 'all';

  // the other filters are normal state
  const [maxPrice, setMaxPrice] = useState(1200);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  function changeSearch(word) {
    setParams({ search: word, category: category });
    setPage(1);
  }

  function changeCategory(newCategory) {
    setParams({ search: search, category: newCategory });
    setPage(1);
  }

  function changePrice(price) {
    setMaxPrice(price);
    setPage(1);
  }

  function changeRating(rating) {
    setMinRating(rating);
    setPage(1);
  }

  function resetFilters() {
    setParams({});
    setMaxPrice(1200);
    setMinRating(0);
    setSort('default');
    setPage(1);
  }

  // the product name in the current language
  function nameOf(product) {
    return lang === 'ar' ? product.nameAr : product.nameEn;
  }

  // Step 1: filter - keep only the products that match every filter
  let result = products.filter((product) => {
    const word = search.toLowerCase();
    const matchSearch = product.nameEn.toLowerCase().includes(word) || (product.nameAr || '').includes(search);
    const matchCategory = category === 'all' || product.category === category;
    const matchPrice = product.price <= maxPrice;
    const matchRating = product.rating >= minRating;
    return matchSearch && matchCategory && matchPrice && matchRating;
  });

  // Step 2: sort - we copy the array first ([...result]) because sort changes the original
  if (sort === 'low') {
    result = [...result].sort((a, b) => a.price - b.price);
  } else if (sort === 'high') {
    result = [...result].sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    result = [...result].sort((a, b) => b.rating - a.rating);
  } else if (sort === 'name') {
    result = [...result].sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  }

  // Step 3: pages - cut only the products of the current page
  const totalPages = Math.ceil(result.length / PER_PAGE);
  const start = (page - 1) * PER_PAGE;
  const pageProducts = result.slice(start, start + PER_PAGE);

  // [1, 2, 3, ...] for the page buttons
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  function countInCategory(categoryId) {
    if (categoryId === 'all') return products.length;
    return products.filter((product) => product.category === categoryId).length;
  }

  const categoryIds = ['all', ...Object.keys(categoryNames)];

  function categoryLabel(categoryId) {
    if (categoryId === 'all') return text.allProducts;
    return categoryNames[categoryId][lang];
  }

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-10">
        <Link to="/" className="hover:text-black dark:hover:text-white">
          {t.nav.home}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{text.title}</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Filters: always visible on big screens, opened by a button on mobile */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block lg:w-60 shrink-0 space-y-8`}>
          <div>
            <h3 className="font-semibold mb-4">{text.categories}</h3>
            <ul className="space-y-2 text-sm">
              {categoryIds.map((id) => (
                <li key={id}>
                  <button
                    onClick={() => changeCategory(id)}
                    className={`flex justify-between w-full cursor-pointer hover:text-[#DB4444] ${
                      category === id ? 'text-[#DB4444] font-semibold' : ''
                    }`}
                  >
                    {categoryLabel(id)}
                    <span className="text-black/40 dark:text-white/40">{countInCategory(id)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">{text.maxPrice}</h3>
            <input
              type="range"
              min="50"
              max="1200"
              step="10"
              value={maxPrice}
              onChange={(e) => changePrice(Number(e.target.value))}
              className="w-full accent-[#DB4444]"
            />
            <div className="flex justify-between text-sm text-black/60 dark:text-white/60 mt-1">
              <span>$50</span>
              <span className="text-[#DB4444] font-semibold">${maxPrice}</span>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">{text.rating}</h3>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" checked={minRating === 4} onChange={() => changeRating(4)} className="accent-[#DB4444]" />
                4 <Star className="w-4 h-4 text-[#FFAD33]" fill="currentColor" /> {text.andUp}
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" checked={minRating === 3} onChange={() => changeRating(3)} className="accent-[#DB4444]" />
                3 <Star className="w-4 h-4 text-[#FFAD33]" fill="currentColor" /> {text.andUp}
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" checked={minRating === 0} onChange={() => changeRating(0)} className="accent-[#DB4444]" />
                {text.allRatings}
              </label>
            </div>
          </div>

          <button
            onClick={resetFilters}
            className="w-full border border-black/30 dark:border-white/30 rounded py-3 font-medium cursor-pointer hover:border-[#DB4444] hover:text-[#DB4444] transition-colors"
          >
            {text.reset}
          </button>
        </aside>

        <div className="flex-1">
          {/* Top bar: search + filters button + sort */}
          <div className="flex flex-wrap gap-4 items-center justify-between mb-8">
            <div className="flex items-center bg-[#F5F5F5] dark:bg-[#181820] rounded px-4 py-3 gap-2 flex-1 min-w-60 max-w-md">
              <Search className="w-4 h-4 text-black/50 dark:text-white/50" />
              <input
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                placeholder={text.search}
                className="bg-transparent outline-none text-sm flex-1"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-2 border border-black/20 dark:border-white/20 rounded px-4 py-3 text-sm cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" /> {text.filters}
              </button>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="border border-black/20 dark:border-white/20 bg-white dark:bg-[#181820] rounded px-4 py-3 text-sm outline-none cursor-pointer"
              >
                <option value="default">{text.sortDefault}</option>
                <option value="low">{text.sortLow}</option>
                <option value="high">{text.sortHigh}</option>
                <option value="rating">{text.sortRating}</option>
                <option value="name">{text.sortName}</option>
              </select>
            </div>
          </div>

          <p className="text-sm text-black/60 dark:text-white/60 mb-6">
            {text.showing} <b className="text-black dark:text-white">{result.length}</b> {text.products}
          </p>

          {/* No results message, or the products grid */}
          {result.length === 0 ? (
            <div className="text-center py-24 bg-[#F5F5F5] dark:bg-[#181820] rounded">
              <PackageSearch className="w-14 h-14 mx-auto text-black/30 dark:text-white/30 mb-4" />
              <h3 className="text-xl font-semibold mb-2">{text.noResults}</h3>
              <p className="text-black/60 dark:text-white/60 mb-6">{text.noResultsDesc}</p>
              <button
                onClick={resetFilters}
                className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-10 py-3 rounded transition-colors cursor-pointer"
              >
                {text.reset}
              </button>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
              {pageProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Page buttons, only if we have more than one page */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {pageNumbers.map((number) => (
                <button
                  key={number}
                  onClick={() => setPage(number)}
                  className={`w-10 h-10 rounded cursor-pointer ${
                    number === page ? 'bg-[#DB4444] text-white' : 'bg-[#F5F5F5] dark:bg-[#181820] hover:bg-black/10'
                  }`}
                >
                  {number}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
