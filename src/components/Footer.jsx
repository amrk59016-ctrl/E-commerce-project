import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SendHorizontal } from 'lucide-react';
import { FacebookIcon, TwitterIcon, InstagramIcon, LinkedinIcon } from './SocialIcons';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { t, showToast } = useApp();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast(t.toasts.messageSent);
    setEmail('');
  };

  return (
    <footer className="bg-black text-[#FAFAFA] pt-16 pb-6 mt-20">
      <div className="max-w-[1170px] mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-14 border-b border-white/15">
        {/* Brand & Subscribe */}
        <div className="flex flex-col gap-4">
          <Link to="/" className="font-heading text-2xl font-bold tracking-wider">
            {t.brand}
          </Link>
          <p className="text-lg font-medium">{t.footer.subscribe}</p>
          <p className="text-sm text-white/80">{t.footer.getOff}</p>
          <form
            onSubmit={handleSubscribe}
            className="flex items-center border border-white/80 rounded px-3 py-2.5 gap-2"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.footer.emailPlaceholder}
              className="bg-transparent text-sm w-full outline-none placeholder:text-white/40"
            />
            <button type="submit" aria-label="Subscribe" className="hover:text-[#DB4444] cursor-pointer">
              <SendHorizontal className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* Support */}
        <div className="flex flex-col gap-4 text-sm">
          <h3 className="text-lg font-medium">{t.footer.support}</h3>
          <p className="text-white/80 leading-relaxed">{t.footer.address}</p>
          <p className="text-white/80">exclusive@gmail.com</p>
          <p className="text-white/80" dir="ltr">+88015-88888-9999</p>
        </div>

        {/* Account */}
        <div className="flex flex-col gap-3 text-sm">
          <h3 className="text-lg font-medium mb-1">{t.footer.account}</h3>
          <Link to="/account" className="text-white/80 hover:text-white transition-colors">
            {t.footer.myAccount}
          </Link>
          <Link to="/login" className="text-white/80 hover:text-white transition-colors">
            {t.footer.loginRegister}
          </Link>
          <Link to="/cart" className="text-white/80 hover:text-white transition-colors">
            {t.footer.cart}
          </Link>
          <Link to="/wishlist" className="text-white/80 hover:text-white transition-colors">
            {t.footer.wishlist}
          </Link>
          <Link to="/" className="text-white/80 hover:text-white transition-colors">
            {t.footer.shop}
          </Link>
        </div>

        {/* Quick Link */}
        <div className="flex flex-col gap-3 text-sm">
          <h3 className="text-lg font-medium mb-1">{t.footer.quickLink}</h3>
          <Link to="/about" className="text-white/80 hover:text-white transition-colors">
            {t.footer.privacy}
          </Link>
          <Link to="/about" className="text-white/80 hover:text-white transition-colors">
            {t.footer.terms}
          </Link>
          <Link to="/contact" className="text-white/80 hover:text-white transition-colors">
            {t.footer.faq}
          </Link>
          <Link to="/contact" className="text-white/80 hover:text-white transition-colors">
            {t.nav.contact}
          </Link>
        </div>

        {/* Download App */}
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-medium">{t.footer.downloadApp}</h3>
          <p className="text-xs text-white/70">{t.footer.saveApp}</p>
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/imgQrcode1.png"
              alt="QR Code"
              className="w-20 h-20 object-cover border border-white/30 rounded bg-white p-0.5"
            />
            <div className="flex flex-col gap-2">
              <img
                src="/assets/imgPngTransparentGooglePlayStoreLogoGooglePlayAppStoreAndroidWalletsTextLabelLogo.png"
                alt="Google Play"
                className="w-28 h-9 object-contain bg-black border border-white/40 rounded px-1"
              />
              <img
                src="/assets/imgDownloadAppstore.png"
                alt="App Store"
                className="w-28 h-9 object-contain bg-black border border-white/40 rounded px-1"
              />
            </div>
          </div>
          <div className="flex items-center gap-5 mt-2">
            <a href="#fb" aria-label="Facebook" className="hover:text-[#DB4444] transition-colors">
              <FacebookIcon className="w-5 h-5" />
            </a>
            <a href="#tw" aria-label="Twitter" className="hover:text-[#DB4444] transition-colors">
              <TwitterIcon className="w-5 h-5" />
            </a>
            <a href="#ig" aria-label="Instagram" className="hover:text-[#DB4444] transition-colors">
              <InstagramIcon className="w-5 h-5" />
            </a>
            <a href="#li" aria-label="LinkedIn" className="hover:text-[#DB4444] transition-colors">
              <LinkedinIcon className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>

      <p className="text-center text-xs sm:text-sm text-white/40 pt-5">
        &copy; {t.footer.copyright}
      </p>
    </footer>
  );
}
