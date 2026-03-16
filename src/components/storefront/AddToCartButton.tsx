'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCart } from '@/lib/cart-context';

interface AddToCartButtonProps {
  productId: string;
  name: string;
  price: number;
  sizes: string[];
  imageUrl: string | null;
}

export default function AddToCartButton({ productId, name, price, sizes, imageUrl }: AddToCartButtonProps) {
  const t = useTranslations('catalog');
  const tCart = useTranslations('cart');
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(sizes.length > 0 ? null : null);
  const [showAdded, setShowAdded] = useState(false);

  function handleAdd() {
    const size = sizes.length > 0 ? selectedSize : null;
    if (sizes.length > 0 && !size) return;

    addItem({ productId, name, price, size, imageUrl });
    setShowAdded(true);
    setTimeout(() => setShowAdded(false), 2000);
  }

  return (
    <div className="space-y-4">
      {/* Size selection */}
      {sizes.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">
            {t('availableSizes')}
          </h3>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`px-4 py-2 border text-sm font-medium transition-colors ${
                  selectedSize === size
                    ? 'border-black bg-black text-white'
                    : 'border-gray-300 text-gray-700 hover:border-black hover:text-black'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add to cart button */}
      <button
        onClick={handleAdd}
        disabled={sizes.length > 0 && !selectedSize}
        className={`w-full py-3 text-sm uppercase tracking-wider font-semibold transition-all duration-300 ${
          showAdded
            ? 'bg-green-600 text-white'
            : sizes.length > 0 && !selectedSize
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-black text-white hover:bg-gray-800'
        }`}
      >
        {showAdded ? `✓ ${tCart('added')}` : t('addToCart')}
      </button>
    </div>
  );
}
