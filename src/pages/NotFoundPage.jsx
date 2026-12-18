import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function NotFoundPage() {
  const { lang, t } = useApp();

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-16">
        <Link to="/" className="hover:text-black dark:hover:text-white">
          {t.nav.home}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">
          {lang === 'ar' ? 'خطأ 404' : '404 Error'}
        </span>
      </div>

      <div className="py-16 text-center flex flex-col items-center gap-8">
        <h1 className="font-heading text-5xl sm:text-8xl font-medium tracking-wide">
          {t.notFound.title}
        </h1>
        <p className="text-base text-black/70 dark:text-white/70 max-w-md">
          {t.notFound.desc}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
          <Link
            to="/"
            className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-12 py-4 rounded transition-colors"
          >
            {t.notFound.backHome}
          </Link>
          <Link
            to="/contact"
            className="border border-black/30 dark:border-white/30 hover:bg-black/5 dark:hover:bg-white/10 font-medium px-8 py-4 rounded transition-colors"
          >
            {t.nav.contact}
          </Link>
        </div>
      </div>
    </div>
  );
}
