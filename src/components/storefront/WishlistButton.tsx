'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';

interface WishlistButtonProps {
  productId: string;
  isLoggedIn: boolean;
}

export default function WishlistButton({ productId, isLoggedIn }: WishlistButtonProps) {
  const t = useTranslations('wishlist');
  const [isWished, setIsWished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tooltip, setTooltip] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) return;
    // Check if product is in wishlist
    fetch('/api/wishlist')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setIsWished(data.some((item: { product_id: string }) => item.product_id === productId));
        }
      })
      .catch(() => {});
  }, [productId, isLoggedIn]);

  async function toggleWishlist() {
    if (!isLoggedIn) {
      setTooltip(t('loginRequired'));
      setTimeout(() => setTooltip(null), 2500);
      return;
    }

    setLoading(true);
    try {
      if (isWished) {
        await fetch('/api/wishlist', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product_id: productId }),
        });
        setIsWished(false);
        setTooltip(t('removed'));
      } else {
        await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product_id: productId }),
        });
        setIsWished(true);
        setTooltip(t('added'));
      }
    } catch { /* ignore */ }
    setLoading(false);
    setTimeout(() => setTooltip(null), 2000);
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={toggleWishlist}
        disabled={loading}
        className={`p-2 border transition-all duration-300 ${
          isWished
            ? 'border-red-300 text-red-500 bg-red-50'
            : 'border-gray-300 text-gray-400 hover:text-red-500 hover:border-red-300'
        }`}
        title={t('title')}
      >
        <svg className="w-5 h-5" fill={isWished ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
      {tooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap">
          {tooltip}
        </div>
      )}
    </div>
  );
}
