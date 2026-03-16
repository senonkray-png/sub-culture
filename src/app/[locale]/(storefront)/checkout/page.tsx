'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCart } from '@/lib/cart-context';
import Image from 'next/image';

export default function CheckoutPage() {
  const t = useTranslations('checkout');
  const tCart = useTranslations('cart');
  const { items, totalPrice, clearCart } = useCart();

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_city: '',
    customer_branch: '',
    payment_method: 'cash_on_delivery',
    no_call_confirm: false,
    save_address: false,
  });
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState<string | null>(null);

  // Load user info + saved address
  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setIsLoggedIn(true);
          // Try loading saved address
          fetch('/api/saved-address')
            .then(res => res.json())
            .then(addr => {
              if (addr && addr.customer_name) {
                setForm(prev => ({
                  ...prev,
                  customer_name: addr.customer_name,
                  customer_phone: addr.customer_phone,
                  customer_city: addr.customer_city,
                  customer_branch: addr.customer_branch,
                }));
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const target = e.target;
    const value = target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : target.value;
    setForm(prev => ({ ...prev, [target.name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.customer_name || !form.customer_phone || !form.customer_city || !form.customer_branch) {
      setError(t('fillAllFields'));
      return;
    }

    if (items.length === 0) return;

    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: items.map(i => ({
            productId: i.productId,
            name: i.name,
            size: i.size,
            quantity: i.quantity,
            price: i.price,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error');
        return;
      }

      setOrderId(data.order_id);
      clearCart();
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  // Success state
  if (orderId) {
    return (
      <main className="min-h-screen bg-white pt-32 pb-16 px-4">
        <div className="max-w-lg mx-auto text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('orderSuccess')}</h1>
          <p className="text-gray-500 mb-6">
            {t('orderNumber')}: <span className="font-mono text-gray-900">{orderId.slice(0, 8).toUpperCase()}</span>
          </p>
          <Link
            href="/catalog"
            className="inline-block bg-black text-white px-8 py-3 text-sm uppercase tracking-wider hover:bg-gray-800 transition-colors"
          >
            {t('backToShop')}
          </Link>
        </div>
      </main>
    );
  }

  // Empty cart
  if (items.length === 0 && !orderId) {
    return (
      <main className="min-h-screen bg-white pt-32 pb-16 px-4">
        <div className="max-w-lg mx-auto text-center">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <p className="text-lg text-gray-400 mb-4">{tCart('empty')}</p>
          <Link
            href="/catalog"
            className="inline-block bg-black text-white px-8 py-3 text-sm uppercase tracking-wider hover:bg-gray-800 transition-colors"
          >
            {tCart('continueShopping')}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 font-[family-name:var(--font-playfair)]">
          {t('title')}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6">
            <div className="bg-white p-6 border border-gray-200 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('customerName')} *
                </label>
                <input
                  type="text"
                  name="customer_name"
                  value={form.customer_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 focus:border-black focus:outline-none transition-colors text-sm"
                  required
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('customerPhone')} *
                </label>
                <input
                  type="tel"
                  name="customer_phone"
                  value={form.customer_phone}
                  onChange={handleChange}
                  placeholder="+380"
                  className="w-full px-4 py-3 border border-gray-300 focus:border-black focus:outline-none transition-colors text-sm"
                  required
                />
              </div>

              {/* City */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('customerCity')} *
                </label>
                <input
                  type="text"
                  name="customer_city"
                  value={form.customer_city}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 focus:border-black focus:outline-none transition-colors text-sm"
                  required
                />
              </div>

              {/* Nova Poshta Branch */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('customerBranch')} *
                </label>
                <input
                  type="text"
                  name="customer_branch"
                  value={form.customer_branch}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 focus:border-black focus:outline-none transition-colors text-sm"
                  required
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t('paymentMethod')} *
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 border border-gray-200 cursor-pointer hover:border-gray-400 transition-colors">
                    <input
                      type="radio"
                      name="payment_method"
                      value="cash_on_delivery"
                      checked={form.payment_method === 'cash_on_delivery'}
                      onChange={handleChange}
                      className="accent-black"
                    />
                    <span className="text-sm">{t('cashOnDelivery')}</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 border border-gray-200 cursor-pointer hover:border-gray-400 transition-colors">
                    <input
                      type="radio"
                      name="payment_method"
                      value="card_online"
                      checked={form.payment_method === 'card_online'}
                      onChange={handleChange}
                      className="accent-black"
                    />
                    <span className="text-sm">{t('cardOnline')}</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="bg-white p-6 border border-gray-200 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="no_call_confirm"
                  checked={form.no_call_confirm}
                  onChange={handleChange}
                  className="accent-black mt-0.5"
                />
                <span className="text-sm text-gray-700">{t('noCallConfirm')}</span>
              </label>

              {isLoggedIn && (
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="save_address"
                    checked={form.save_address}
                    onChange={handleChange}
                    className="accent-black mt-0.5"
                  />
                  <span className="text-sm text-gray-700">{t('saveAddress')}</span>
                </label>
              )}
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 text-sm border border-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-4 text-sm uppercase tracking-wider font-semibold hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? '...' : t('placeOrder')}
            </button>
          </form>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 p-6 sticky top-24">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-700 mb-4">
                {t('orderItems')}
              </h2>
              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.size}`} className="flex gap-3">
                    <div className="w-14 h-18 bg-gray-100 flex-shrink-0 relative overflow-hidden">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="56px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">📦</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 truncate">{item.name}</p>
                      {item.size && <p className="text-xs text-gray-500">{item.size}</p>}
                      <p className="text-xs text-gray-500">× {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-200 pt-4 flex items-center justify-between text-lg font-bold">
                <span>{tCart('total')}</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
