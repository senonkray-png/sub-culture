import { getTranslations, getLocale } from 'next-intl/server';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Link } from '@/i18n/navigation';

function localizedField(item: Record<string, unknown>, field: string, locale: string): string {
  return (item[`${field}_${locale}`] as string) || (item[`${field}_en`] as string) || '';
}

export default async function CatalogPage() {
  const t = await getTranslations('catalog');
  const locale = await getLocale();
  const supabase = await createClient();

  const [categoriesRes, productsRes] = await Promise.all([
    supabase.from('categories').select('*').is('parent_id', null).order('sort_order'),
    supabase.from('products').select('*, product_images(*)').eq('is_published', true).order('sort_order'),
  ]);

  const categories = categoriesRes.data || [];
  const products = productsRes.data || [];

  return (
    <div className="pt-20 pb-16">
      {/* Заголовок */}
      <div className="max-w-7xl mx-auto px-4 mb-10">
        <h1 className="text-3xl md:text-4xl font-playfair font-bold">{t('title')}</h1>
      </div>

      {/* Категории */}
      {categories.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 mb-12">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const catName = localizedField(cat, 'name', locale);
              return (
                <Link
                  key={cat.id}
                  href={`/catalog/${cat.slug}`}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-200"
                >
                  {cat.image_url && (
                    <Image
                      src={cat.image_url}
                      alt={catName}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-white text-lg font-playfair font-bold drop-shadow">{catName}</h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Все товары */}
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-xl font-semibold mb-6">{t('allProducts')}</h2>

        {products.length === 0 ? (
          <p className="text-gray-500 text-center py-12">{t('noProducts')}</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => {
              const images = (product.product_images || []).sort(
                (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order
              );
              const firstImage = images[0];
              const productName = localizedField(product, 'name', locale);
              return (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className="group"
                >
                  <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden mb-3 relative">
                    {firstImage ? (
                      <Image
                        src={firstImage.image_url}
                        alt={productName}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">
                        📦
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm font-medium text-gray-800">{productName}</h3>
                  <p className="text-sm font-semibold mt-1">${product.price}</p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
