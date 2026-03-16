'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import Image from 'next/image';

interface WishlistProduct {
  id: string;
  product_id: string;
  products: {
    id: string;
    name_en: string;
    name_ru: string;
    name_uk: string;
    price: number;
    product_images: { image_url: string; sort_order: number }[];
  };
}

function localizedField(item: Record<string, unknown>, field: string, locale: string): string {
  return (item[`${field}_${locale}`] as string) || (item[`${field}_en`] as string) || '';
}

export default function WishlistPage() {
  const t = useTranslations('wishlist');
  const tCart = useTranslations('cart');
  const locale = useLocale();
  const router = useRouter();
  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (!data.user) {
          router.push('/auth/login');
          return;
        }
        setIsLoggedIn(true);
        return fetch('/api/wishlist');
      })
      .then(res => res?.json())
      .then(data => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  async function removeFromWishlist(productId: string) {
    await fetch('/api/wishlist', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId }),
    });
    setItems(prev => prev.filter(i => i.product_id !== productId));
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-white pt-32 pb-16 px-4">
        <div className="max-w-5xl mx-auto text-center text-gray-400">...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 font-[family-name:var(--font-playfair)]">
          {t('title')}
        </h1>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <p className="text-lg text-gray-400 mb-4">{t('empty')}</p>
            <Link
              href="/catalog"
              className="inline-block bg-black text-white px-8 py-3 text-sm uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
              {tCart('continueShopping')}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {items.map((item) => {
              const product = item.products;
              const prodRecord = product as unknown as Record<string, unknown>;
              const images = product.product_images || [];
              const firstImage = images.sort((a, b) => a.sort_order - b.sort_order)[0];
              const name = localizedField(prodRecord, 'name', locale);

              return (
                <div key={item.id} className="group relative">
                  <Link href={`/product/${product.id}`}>
                    <div className="aspect-[3/4] bg-gray-100 overflow-hidden relative mb-2">
                      {firstImage ? (
                        <Image
                          src={firstImage.image_url}
                          alt={name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">📦</div>
                      )}
                    </div>
                    <h3 className="text-sm font-medium text-gray-900">{name}</h3>
                    <p className="text-sm text-gray-500">${product.price.toFixed(2)}</p>
                  </Link>

                  {/* Remove button */}
                  <button
                    onClick={() => removeFromWishlist(item.product_id)}
                    className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full text-red-500 hover:bg-red-50 transition-colors shadow-sm"
                    title={tCart('remove')}
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
