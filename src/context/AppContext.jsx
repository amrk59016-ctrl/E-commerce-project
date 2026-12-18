import { createContext, useContext, useEffect, useState } from 'react';
import { products } from '../data/products';
import { translations } from '../i18n/translations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('cart');
    if (saved) return JSON.parse(saved);
    return [
      { productId: 'ips-gaming-monitor', quantity: 1 },
      { productId: 'havit-g92', quantity: 2 },
    ];
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('wishlist');
    if (saved) return JSON.parse(saved);
    return ['gucci-duffle-bag', 'rgb-cpu-cooler', 'gp11-gamepad', 'quilted-satin-jacket'];
  });

  const [couponDiscount, setCouponDiscount] = useState(0);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : { name: 'Md Rimel', email: 'rimel1111@gmail.com' };
  });

  const [checkoutInfo, setCheckoutInfo] = useState({
    firstName: 'Md Rimel',
    companyName: '',
    streetAddress: 'Kingston, 5236, United State',
    apartment: '',
    townCity: 'New York',
    phoneNumber: '+8801611112222',
    emailAddress: 'rimel1111@gmail.com',
    paymentMethod: 'card',
  });

  const [lastOrder, setLastOrder] = useState(null);
  const [toast, setToast] = useState(null);

  const t = translations[lang];

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const toggleLanguage = () => setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const addToCart = (productId, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { productId, quantity: qty }];
    });
    showToast(t.toasts.addedToCart);
    return true;
  };

  const updateCartQty = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setCouponDiscount(0);
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? t.toasts.removedFromWishlist : t.toasts.addedToWishlist);
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const moveAllWishlistToCart = () => {
    wishlist.forEach((id) => addToCart(id, 1));
    setWishlist([]);
  };

  const applyCoupon = (code) => {
    if (code.trim().toUpperCase() === 'EXCLUSIVE10') {
      setCouponDiscount(0.1);
      showToast(t.toasts.couponApplied);
      return true;
    }
    showToast(t.toasts.invalidCoupon);
    return false;
  };

  const cartItemsDetailed = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean);

  const cartSubtotal = cartItemsDetailed.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const cartTotal = Math.round(cartSubtotal * (1 - couponDiscount));
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        products,
        lang,
        setLang,
        toggleLanguage,
        theme,
        toggleTheme,
        t,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        cart,
        cartItemsDetailed,
        cartSubtotal,
        cartTotal,
        cartCount,
        couponDiscount,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        applyCoupon,
        wishlist,
        toggleWishlist,
        moveAllWishlistToCart,
        user,
        setUser,
        checkoutInfo,
        setCheckoutInfo,
        lastOrder,
        setLastOrder,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
