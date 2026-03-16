import { useTranslations } from 'next-intl';
import LogoImage from '@/components/shared/LogoImage';

export default function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="bg-black text-white py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <LogoImage width={32} height={32} className="invert opacity-70" />
            <h3 className="text-xl font-playfair font-bold tracking-wider">SubCulture</h3>
          </div>

          <div className="flex gap-6 text-sm text-white/60">
            <a href="#" className="hover:text-white transition-colors">
              {t('contact')}
            </a>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-white/10 text-center text-xs text-white/40">
          © {new Date().getFullYear()} SubCulture. {t('rights')}.
        </div>
      </div>
    </footer>
  );
}
