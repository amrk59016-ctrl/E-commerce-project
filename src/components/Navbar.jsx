import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingCart,
  User,
  Sun,
  Moon,
  Languages,
  Menu,
  X,
  LogOut,
  ShoppingBag,
  XCircle,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const {
    lang,
    toggleLanguage,
    theme,
    toggleTheme,
    t,
    searchQuery,
    setSearchQuery,
    cartCount,
    wishlist,
    user,
    setUser,
    toast,
  } = useApp();

  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm md:text-base transition-colors pb-0.5 ${
      isActive
        ? 'border-b-2 border-black dark:border-white font-medium'
        : 'hover:text-[#DB4444]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#0b0b0f] border-b border-black/10 dark:border-white/10 transition-colors">
      {/* Top Promo & Quick Controls Bar */}
      <div className="bg-black text-[#FAFAFA] text-xs sm:text-sm py-2.5 px-4">
        <div className="max-w-[1170px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="hidden lg:block w-36" />
          <div className="flex items-center gap-2 text-center mx-auto">
            <span className="opacity-95">{t.promoBanner}</span>
            <Link
              to="/"
              className="font-semibold underline underline-offset-4 hover:text-[#DB4444] transition-colors whitespace-nowrap"
            >
              {t.shopNow}
            </Link>
          </div>
          <div className="flex items-center gap-2 mx-auto lg:mx-0">
            <button
              onClick={toggleLanguage}
              aria-label="Toggle Language"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 transition-colors text-xs font-medium cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'العربية' : 'English'}</span>
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle Dark Mode"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 transition-colors text-xs font-medium cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-yellow-300" />
                  <span>{lang === 'en' ? 'Light' : 'فاتح'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Dark' : 'داكن'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-[1170px] mx-auto px-4 pt-5 pb-4 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="font-heading text-2xl font-bold tracking-wider text-black dark:text-white shrink-0"
        >
          {t.brand}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-black dark:text-gray-200">
          <NavLink to="/" className={navLinkClass}>
            {t.nav.home}
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            {t.nav.contact}
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            {t.nav.about}
          </NavLink>
          {!user ? (
            <NavLink to="/signup" className={navLinkClass}>
              {t.nav.signUp}
            </NavLink>
          ) : (
            <NavLink to="/login" className={navLinkClass}>
              {t.nav.logIn}
            </NavLink>
          )}
        </nav>

        {/* Search & Action Icons */}
        <div className="flex items-center gap-3 sm:gap-4">
          <form
            onSubmit={handleSearch}
            className="hidden sm:flex items-center bg-[#F5F5F5] dark:bg-[#1a1a22] rounded px-3 py-1.5 w-52 lg:w-64"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="bg-transparent text-xs sm:text-sm w-full outline-none text-black dark:text-white placeholder:text-black/50 dark:placeholder:text-white/50"
            />
            <button type="submit" aria-label="Search" className="text-black dark:text-white cursor-pointer">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="relative p-1.5 hover:text-[#DB4444] transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -end-1 bg-[#DB4444] text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative p-1.5 hover:text-[#DB4444] transition-colors"
            aria-label="Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -end-1 bg-[#DB4444] text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Account Menu */}
          <div className="relative">
            <button
              onClick={() => setAccountOpen((o) => !o)}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                accountOpen || user
                  ? 'bg-[#DB4444] text-white'
                  : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              aria-label="Account"
            >
              <User className="w-5 h-5" />
            </button>

            {accountOpen && (
              <div
                onMouseLeave={() => setAccountOpen(false)}
                className="absolute end-0 mt-2 w-56 rounded-md bg-black/85 backdrop-blur-xl text-white shadow-xl py-3 px-4 flex flex-col gap-3 text-sm z-50 border border-white/10"
              >
                <Link
                  to="/account"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-3 hover:text-[#DB4444] transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>{t.nav.manageAccount}</span>
                </Link>
                <Link
                  to="/account"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-3 hover:text-[#DB4444] transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t.nav.myOrders}</span>
                </Link>
                <Link
                  to="/account"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-3 hover:text-[#DB4444] transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  <span>{t.nav.myCancellations}</span>
                </Link>
                <Link
                  to="/account"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-3 hover:text-[#DB4444] transition-colors"
                >
                  <Star className="w-4 h-4" />
                  <span>{t.nav.myReviews}</span>
                </Link>
                {user ? (
                  <button
                    onClick={() => {
                      setUser(null);
                      setAccountOpen(false);
                      navigate('/login');
                    }}
                    className="flex items-center gap-3 hover:text-[#DB4444] transition-colors text-start cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.nav.logout}</span>
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-3 hover:text-[#DB4444] transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.nav.logIn}</span>
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-1.5 cursor-pointer"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-3 border-t border-black/10 dark:border-white/10 pt-3">
          <form
            onSubmit={handleSearch}
            className="flex items-center bg-[#F5F5F5] dark:bg-[#1a1a22] rounded px-3 py-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="bg-transparent text-sm w-full outline-none"
            />
            <Search className="w-4 h-4" />
          </form>
          <NavLink to="/" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {t.nav.home}
          </NavLink>
          <NavLink to="/contact" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {t.nav.contact}
          </NavLink>
          <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {t.nav.about}
          </NavLink>
          <NavLink to="/signup" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {t.nav.signUp}
          </NavLink>
          <NavLink to="/payment" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {t.payment.breadcrumb}
          </NavLink>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 end-6 z-50 bg-black dark:bg-[#DB4444] text-white px-5 py-3 rounded shadow-lg text-sm font-medium animate-bounce">
          {toast}
        </div>
      )}
    </header>
  );
}
