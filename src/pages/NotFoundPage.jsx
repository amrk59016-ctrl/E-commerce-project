import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function NotFoundPage() {
  const { t } = useApp();

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-24 text-center flex flex-col items-center gap-8">
      <h1 className="font-heading text-5xl sm:text-8xl font-medium tracking-wide">
        {t.notFound.title}
      </h1>
      <p className="text-base text-black/70 dark:text-white/70">{t.notFound.desc}</p>
      <Link
        to="/"
        className="bg-[#DB4444] hover:bg-[#c03939] text-white font-medium px-12 py-4 rounded transition-colors mt-4"
      >
        {t.notFound.backHome}
      </Link>
    </div>
  );
}
