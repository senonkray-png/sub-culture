import { getTranslations, getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Link } from '@/i18n/navigation';

function localizedField(item: Record<string, unknown>, field: string, locale: string): string {
  return (item[`${field}_${locale}`] as string) || (item[`${field}_en`] as string) || '';
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await getTranslations('catalog');
  const locale = await getLocale();
  const supabase = await createClient();

  // Находим категорию по slug
  const { data: category } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!category) notFound();

  // Получаем подкатегории и товары
  const [subcatsRes, productsRes] = await Promise.all([
    supabase.from('categories').select('*').eq('parent_id', category.id).order('sort_order'),
    supabase.from('products').select('*, product_images(*)').eq('category_id', category.id).eq('is_published', true).order('sort_order'),
  ]);

  const subcategories = subcatsRes.data || [];
  const products = productsRes.data || [];
  const categoryName = localizedField(category, 'name', locale);

  return (
    <div className="pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/catalog" className="hover:text-black transition-colors">
            {t('title')}
          </Link>
          <span>/</span>
          <span className="text-black">{categoryName}</span>
        </div>

        {/* Заголовок категории */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-playfair font-bold">{categoryName}</h1>
        </div>

        {/* Подкатегории */}
        {subcategories.length > 0 && (
          <div className="mb-12">
            <h2 className="text-lg font-semibold mb-4">{t('subcategories')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {subcategories.map((sub) => {
                const subName = localizedField(sub, 'name', locale);
                return (
                  <Link
                    key={sub.id}
                    href={`/catalog/${sub.slug}`}
                    className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-200"
                  >
                    {sub.image_url && (
                      <Image
                        src={sub.image_url}
                        alt={subName}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="text-white text-lg font-playfair font-bold drop-shadow">{subName}</h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Товары */}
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
