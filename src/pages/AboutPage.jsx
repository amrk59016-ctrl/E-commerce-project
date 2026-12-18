import { Link } from 'react-router-dom';
import {
  Store,
  DollarSign,
  ShoppingBag,
  Coins,
  Truck,
  Headphones,
  ShieldCheck,
} from 'lucide-react';
import { TwitterIcon, InstagramIcon, LinkedinIcon } from '../components/SocialIcons';
import { useApp } from '../context/AppContext';

export default function AboutPage() {
  const { lang, t } = useApp();

  const stats = [
    { icon: Store, value: '10.5k', label: t.about.stat1, highlight: false },
    { icon: DollarSign, value: '33k', label: t.about.stat2, highlight: true },
    { icon: ShoppingBag, value: '45.5k', label: t.about.stat3, highlight: false },
    { icon: Coins, value: '25k', label: t.about.stat4, highlight: false },
  ];

  const team = [
    { name: 'Tom Cruise', role: 'Founder & Chairman', img: '/assets/imgImage46.png' },
    { name: 'Emma Watson', role: 'Managing Director', img: '/assets/imgImage51.png' },
    { name: 'Will Smith', role: 'Product Designer', img: '/assets/imgImage47.png' },
  ];

  const services = [
    {
      icon: Truck,
      title: t.services?.deliveryTitle || (lang === 'ar' ? 'توصيل مجاني وسريع' : 'FREE AND FAST DELIVERY'),
      desc:
        t.services?.deliveryDesc ||
        (lang === 'ar'
          ? 'توصيل مجاني لجميع الطلبات فوق 140 دولار'
          : 'Free delivery for all orders over $140'),
    },
    {
      icon: Headphones,
      title: t.services?.supportTitle || (lang === 'ar' ? 'خدمة عملاء 24/7' : '24/7 CUSTOMER SERVICE'),
      desc:
        t.services?.supportDesc ||
        (lang === 'ar'
          ? 'دعم فني متواصل طوال أيام الأسبوع'
          : 'Friendly 24/7 customer support'),
    },
    {
      icon: ShieldCheck,
      title: t.services?.guaranteeTitle || (lang === 'ar' ? 'ضمان استرداد الأموال' : 'MONEY BACK GUARANTEE'),
      desc:
        t.services?.guaranteeDesc ||
        (lang === 'ar'
          ? 'نعيد لك أموالك خلال 30 يوماً'
          : 'We return money within 30 days'),
    },
  ];

  return (
    <div className="max-w-[1170px] mx-auto px-4 py-12">
      <div className="flex items-center gap-2 text-sm text-black/50 dark:text-white/50 mb-12">
        <Link to="/" className="hover:text-black dark:hover:text-white">
          {t.nav.home}
        </Link>
        <span>/</span>
        <span className="text-black dark:text-white font-medium">{t.about.breadcrumb}</span>
      </div>

      {/* Our Story */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 mb-24">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold">{t.about.storyTitle}</h1>
          <p className="text-base leading-relaxed text-black/80 dark:text-white/80">
            {t.about.storyP1}
          </p>
          <p className="text-base leading-relaxed text-black/80 dark:text-white/80">
            {t.about.storyP2}
          </p>
        </div>

        <div className="lg:col-span-7 rounded overflow-hidden">
          <img
            src="/assets/imgPortraitTwoAfricanFemalesHoldingShoppingBagsWhileReactingSomethingTheirSmartphone1.png"
            alt="Our Story"
            className="w-full max-h-[520px] object-cover rounded"
          />
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 mb-24">
        {stats.map((st) => (
          <div
            key={st.value}
            className={`group border rounded p-7 flex flex-col items-center text-center gap-3 transition-colors ${
              st.highlight
                ? 'bg-[#DB4444] text-white border-[#DB4444]'
                : 'border-black/25 dark:border-white/25 hover:bg-[#DB4444] hover:text-white hover:border-[#DB4444]'
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-black/10 dark:bg-white/15 flex items-center justify-center">
              <div className="w-11 h-11 rounded-full bg-black text-white flex items-center justify-center">
                <st.icon className="w-5 h-5" />
              </div>
            </div>
            <span className="font-heading text-3xl font-bold">{st.value}</span>
            <span className="text-sm">{st.label}</span>
          </div>
        ))}
      </section>

      {/* Team */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
        {team.map((member) => (
          <div key={member.name} className="flex flex-col gap-4">
            <div className="bg-[#F5F5F5] dark:bg-[#181820] rounded h-[360px] flex items-end justify-center overflow-hidden pt-6">
              <img src={member.img} alt={member.name} className="max-h-full object-contain" />
            </div>
            <div>
              <h3 className="font-heading text-2xl font-medium">{member.name}</h3>
              <p className="text-sm text-black/70 dark:text-white/70">{member.role}</p>
            </div>
            <div className="flex items-center gap-4">
              <a href="#twitter" aria-label={`${member.name} Twitter`} className="hover:text-[#DB4444] transition-colors">
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a href="#instagram" aria-label={`${member.name} Instagram`} className="hover:text-[#DB4444] transition-colors">
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a href="#linkedin" aria-label={`${member.name} LinkedIn`} className="hover:text-[#DB4444] transition-colors">
                <LinkedinIcon className="w-4 h-4" />
              </a>
            </div>
          </div>
        ))}
      </section>

      {/* Guarantees */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-10 py-6">
        {services.map((svc) => (
          <div key={svc.title} className="flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-black/15 dark:bg-white/15 flex items-center justify-center">
              <div className="w-11 h-11 rounded-full bg-black text-white flex items-center justify-center">
                <svc.icon className="w-5 h-5" />
              </div>
            </div>
            <h3 className="font-semibold text-base mt-1">{svc.title}</h3>
            <p className="text-sm text-black/70 dark:text-white/70">{svc.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
