import { getTranslations, getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import ProductGallery from '@/components/storefront/ProductGallery';
import ProductViewTracker from '@/components/storefront/ProductViewTracker';
import AddToCartButton from '@/components/storefront/AddToCartButton';
import WishlistButton from '@/components/storefront/WishlistButton';

function localizedField(item: Record<string, unknown>, field: string, locale: string): string {
  return (item[`${field}_${locale}`] as string) || (item[`${field}_en`] as string) || '';
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations('catalog');
  const tCommon = await getTranslations('common');
  const locale = await getLocale();
  const supabase = await createClient();

  // Получаем товар с изображениями и категорией
  const { data: product } = await supabase
    .from('products')
    .select('*, product_images(*), categories(*)')
    .eq('id', id)
    .eq('is_published', true)
    .single();

  if (!product) notFound();

  const category = product.categories as unknown as Record<string, unknown> | null;
  const images = (product.product_images as unknown as { image_url: string; sort_order: number }[]) || [];
  const name = localizedField(product as unknown as Record<string, unknown>, 'name', locale);
  const description = localizedField(product as unknown as Record<string, unknown>, 'description', locale);

  // Проверяем авторизацию для wishlist
  const { data: { user } } = await supabase.auth.getUser();

  // Похожие товары (из той же категории)
  const { data: relatedProducts } = await supabase
    .from('products')
    .select('*, product_images(*)')
    .eq('category_id', product.category_id)
    .eq('is_published', true)
    .neq('id', product.id)
    .order('sort_order')
    .limit(4);

  return (
    <main className="min-h-screen bg-white">
      <ProductViewTracker productId={product.id} />

      {/* Хлебные крошки */}
      <div className="max-w-7xl mx-auto px-4 pt-6 pb-2">
        <nav className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-black transition-colors">
            {tCommon('home')}
          </Link>
          <span>/</span>
          <Link href="/catalog" className="hover:text-black transition-colors">
            {t('title')}
          </Link>
          {category && (
            <>
              <span>/</span>
              <Link
                href={`/catalog/${(category as Record<string, unknown>).slug}`}
                className="hover:text-black transition-colors"
              >
                {localizedField(category as Record<string, unknown>, 'name', locale)}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-black">{name}</span>
        </nav>
      </div>

      {/* Товар */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Галерея */}
          <ProductGallery images={images} />

          {/* Информация */}
          <div className="space-y-6">
            <div>
              <h1 className="font-[family-name:var(--font-playfair)] text-3xl md:text-4xl font-bold text-gray-900">
                {name}
              </h1>
              {category && (
                <Link
                  href={`/catalog/${(category as Record<string, unknown>).slug}`}
                  className="text-sm text-gray-500 hover:text-black transition-colors mt-1 inline-block"
                >
                  {localizedField(category as Record<string, unknown>, 'name', locale)}
                </Link>
              )}
            </div>

            <p className="text-3xl font-bold text-gray-900">
              ${product.price.toFixed(2)}
            </p>

            {/* Корзина + Избранное */}
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <AddToCartButton
                  productId={product.id}
                  name={name}
                  price={product.price}
                  sizes={product.sizes || []}
                  imageUrl={images.sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url || null}
                />
              </div>
              <WishlistButton productId={product.id} isLoggedIn={!!user} />
            </div>

            {/* Описание */}
            {description && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">
                  {t('description')}
                </h3>
                <div className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {description}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Похожие товары */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 border-t border-gray-100">
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-gray-900 mb-6">
            {t('relatedProducts')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((rp) => {
              const rpRecord = rp as unknown as Record<string, unknown>;
              const rpImages = (rp.product_images as unknown as { image_url: string; sort_order: number }[]) || [];
              const rpImage = rpImages.sort((a, b) => a.sort_order - b.sort_order)[0];
              return (
                <Link key={rp.id} href={`/product/${rp.id}`} className="group">
                  <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden relative mb-2">
                    {rpImage ? (
                      <Image
                        src={rpImage.image_url}
                        alt={localizedField(rpRecord, 'name', locale)}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">
                        📦
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 group-hover:text-gray-600 transition-colors">
                    {localizedField(rpRecord, 'name', locale)}
                  </h3>
                  <p className="text-sm text-gray-500">${rp.price.toFixed(2)}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
