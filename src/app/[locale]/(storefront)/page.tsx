import { getTranslations } from 'next-intl/server';
import { getLocale } from 'next-intl/server';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/config';
import LogoImage from '@/components/shared/LogoImage';

function localizedField(item: Record<string, unknown>, field: string, locale: string): string {
  return (item[`${field}_${locale}`] as string) || (item[`${field}_en`] as string) || '';
}

export default async function HomePage() {
  const t = await getTranslations('common');
  const locale = await getLocale() as Locale;
  const supabase = await createClient();

  // Загружаем все данные параллельно
  const [blocksRes, fcRes, fpRes] = await Promise.all([
    supabase.from('homepage_blocks').select('*').order('block_number'),
    supabase.from('homepage_featured_categories').select('*, categories(*)').order('sort_order'),
    supabase.from('homepage_featured_products').select('*, products(*, product_images(*))').order('sort_order'),
  ]);

  const blocks = blocksRes.data || [];
  const featuredCategories = fcRes.data || [];
  const featuredProducts = fpRes.data || [];

  function getBlockImage(blockNum: number): string | null {
    const block = blocks.find(b => b.block_number === blockNum);
    return block?.image_url || null;
  }

  const block1 = getBlockImage(1);
  const block2 = getBlockImage(2);
  const block4 = getBlockImage(4);
  const block5 = getBlockImage(5);
  const block7 = getBlockImage(7);
  const block8 = getBlockImage(8);

  return (
    <div>
      {/* ===== Блок 1: Hero Banner ===== */}
      <section className="relative h-screen w-full bg-gray-900 flex items-center justify-center overflow-hidden">
        {block1 && (
          <Image
            src={block1}
            alt="Hero banner"
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="text-center text-white z-10">
          {/* Brand logo mark */}
          <div className="flex justify-center mb-6">
            <LogoImage width={80} height={80} className="invert opacity-90" />
          </div>
          <p className="text-sm uppercase tracking-[0.3em] mb-4 font-sans text-white/70">
            {t('newCollection')}
          </p>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-playfair font-bold tracking-wide">
            Sub Culture
          </h1>
          <div className="mt-8">
            <Link
              href="/catalog"
              className="inline-block border border-white/60 text-white px-8 py-3 text-sm uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300"
            >
              {t('shopNow')}
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Блок 2: Полноэкранное изображение ===== */}
      <section className="relative h-screen w-full bg-gray-800 overflow-hidden">
        {block2 && (
          <Image
            src={block2}
            alt="Lookbook"
            fill
            className="object-cover"
          />
        )}
      </section>

      {/* ===== Блок 3: Сетка категорий ===== */}
      <section className="w-full">
        {featuredCategories.length > 0 ? (
          <div className={`grid grid-cols-2 w-full ${
            featuredCategories.length >= 5 ? 'md:grid-cols-3 lg:grid-cols-5' :
            featuredCategories.length >= 3 ? 'md:grid-cols-3' :
            'md:grid-cols-2'
          }`}>
            {featuredCategories.map((fc: Record<string, unknown>) => {
              const cat = fc.categories as Record<string, unknown>;
              const coverUrl = (fc.cover_image_url as string) || (cat.image_url as string) || null;
              const catName = localizedField(cat, 'name', locale);
              return (
                <Link
                  key={fc.id as string}
                  href={`/catalog/${cat.slug}`}
                  className="relative aspect-square bg-gray-700 flex items-center justify-center group cursor-pointer overflow-hidden"
                >
                  {coverUrl && (
                    <Image
                      src={coverUrl}
                      alt={catName}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-300" />
                  <span className="text-white text-lg md:text-xl uppercase tracking-wider font-playfair z-10 text-center px-2 drop-shadow-lg">
                    {catName}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 w-full">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="relative aspect-square bg-gray-700 flex items-center justify-center"
              >
                <span className="text-white/50 text-lg uppercase tracking-wider font-playfair">
                  {t('categories')} {i}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ===== Блок 4: Полноэкранное изображение ===== */}
      <section className="relative h-screen w-full bg-gray-900 overflow-hidden">
        {block4 && (
          <Image
            src={block4}
            alt="Collection"
            fill
            className="object-cover"
          />
        )}
      </section>

      {/* ===== Блок 5: Полноэкранное изображение ===== */}
      <section className="relative h-screen w-full bg-gray-800 overflow-hidden">
        {block5 && (
          <Image
            src={block5}
            alt="Lifestyle"
            fill
            className="object-cover"
          />
        )}
      </section>

      {/* ===== Блок 6: Два ряда карточек товаров ===== */}
      <section className="w-full py-16 px-4 bg-white">
        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-7xl mx-auto">
            {featuredProducts.map((fp: Record<string, unknown>) => {
              const product = fp.products as Record<string, unknown>;
              const images = (product.product_images as Record<string, unknown>[]) || [];
              const firstImage = images.sort(
                (a, b) => (a.sort_order as number) - (b.sort_order as number)
              )[0];
              const productName = localizedField(product, 'name', locale);
              return (
                <Link
                  key={fp.id as string}
                  href={`/product/${product.id}`}
                  className="group cursor-pointer"
                >
                  <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden mb-3 relative">
                    {firstImage ? (
                      <Image
                        src={firstImage.image_url as string}
                        alt={productName}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                        📦
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm text-gray-700 text-center font-medium">
                    {productName}
                  </h3>
                  <p className="text-center text-sm font-semibold mt-1">
                    ${product.price as number}
                  </p>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-7xl mx-auto">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="group">
                <div className="aspect-[3/4] bg-gray-100 rounded-lg mb-3" />
                <p className="text-sm text-gray-400 text-center">{t('products')} {i + 1}</p>
                <p className="text-center text-sm font-semibold text-gray-300">$ --</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ===== Блок 7: Полноэкранное изображение ===== */}
      <section className="relative h-screen w-full bg-gray-900 overflow-hidden">
        {block7 && (
          <Image
            src={block7}
            alt="Editorial"
            fill
            className="object-cover"
          />
        )}
      </section>

      {/* ===== Блок 8: Полноэкранное изображение ===== */}
      <section className="relative h-screen w-full bg-gray-800 overflow-hidden">
        {block8 && (
          <Image
            src={block8}
            alt="Brand story"
            fill
            className="object-cover"
          />
        )}
      </section>
    </div>
  );
}
