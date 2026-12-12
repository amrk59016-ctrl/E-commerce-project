import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, PackageSearch, Star } from 'lucide-react';
import { products } from '../data/products';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

// Names of the categories that have products (English + Arabic)
const categoryNames = {
  computers: { en: 'Computers', ar: 'كمبيوتر' },
  gaming: { en: 'Gaming', ar: 'ألعاب' },
  camera: { en: 'Camera', ar: 'كاميرات' },
  fashion: { en: 'Fashion', ar: 'أزياء' },
  home: { en: 'Home', ar: 'المنزل' },
  beauty: { en: 'Beauty', ar: 'تجميل' },
  toys: { en: 'Toys', ar: 'ألعاب أطفال' },
  sports: { en: 'Sports', ar: 'رياضة' },
  pets: { en: 'Pets', ar: 'حيوانات أليفة' },
};

export default function ProductsPage() {
  const { lang, t } = useApp();
  const text = t.productsPage;

  // search and category live in the URL, example: /products?search=game&category=gaming
  // so any page can send the user here with a ready filter
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || 'all';

  // the other filters are normal state
  const [maxPrice, setMaxPrice] = useState(1200);
  const [minRating, setMinRating] = useState(0);

  function changeSearch(word) {
    setParams({ search: word, category: category });
  }

  function changeCategory(newCategory) {
    setParams({ search: search, category: newCategory });
  }

  function resetFilters() {
    setParams({});
    setMaxPrice(1200);
    setMinRating(0);
  }

  // keep only the products that match every filter
  const result = products.filter((product) => {
    const word = search.toLowerCase();
    const matchSearch = product.nameEn.toLowerCase().includes(word) || (product.nameAr || '').includes(search);
    const matchCategory = category === 'all' || product.category === category;
    const matchPrice = product.price <= maxPrice;
    const matchRating = product.rating >= minRating;
    return matchSearch && matchCategory && matchPrice && matchRating;
  });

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
        {/* Filters */}
        <aside className="lg:w-60 shrink-0 space-y-8">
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
              onChange={(e) => setMaxPrice(Number(e.target.value))}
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
                <input type="radio" checked={minRating === 4} onChange={() => setMinRating(4)} className="accent-[#DB4444]" />
                4 <Star className="w-4 h-4 text-[#FFAD33]" fill="currentColor" /> {text.andUp}
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" checked={minRating === 3} onChange={() => setMinRating(3)} className="accent-[#DB4444]" />
                3 <Star className="w-4 h-4 text-[#FFAD33]" fill="currentColor" /> {text.andUp}
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" checked={minRating === 0} onChange={() => setMinRating(0)} className="accent-[#DB4444]" />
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
          {/* Search box */}
          <div className="flex items-center bg-[#F5F5F5] dark:bg-[#181820] rounded px-4 py-3 gap-2 max-w-md mb-8">
            <Search className="w-4 h-4 text-black/50 dark:text-white/50" />
            <input
              value={search}
              onChange={(e) => changeSearch(e.target.value)}
              placeholder={text.search}
              className="bg-transparent outline-none text-sm flex-1"
            />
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
              {result.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
