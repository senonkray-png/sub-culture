'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    published: 0,
    pageViews: 0,
    uniqueVisitors: 0,
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchStats = useCallback(async () => {
    const [productsRes, categoriesRes, publishedRes, pageViewsRes, visitorsRes] = await Promise.all([
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('categories').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('page_views').select('*', { count: 'exact', head: true }),
      supabase.from('page_views').select('visitor_id'),
    ]);

    const uniqueVisitors = new Set(visitorsRes.data?.map(v => v.visitor_id) || []).size;

    setStats({
      products: productsRes.count || 0,
      categories: categoriesRes.count || 0,
      published: publishedRes.count || 0,
      pageViews: pageViewsRes.count || 0,
      uniqueVisitors,
    });
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const cards = [
    { label: 'Всего товаров', value: stats.products, icon: '📦' },
    { label: 'Опубликовано', value: stats.published, icon: '✅' },
    { label: 'Категории', value: stats.categories, icon: '📁' },
    { label: 'Просмотры', value: stats.pageViews, icon: '👁' },
    { label: 'Уник. посетители', value: stats.uniqueVisitors, icon: '👤' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Панель управления</h1>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {cards.map((card) => (
            <div key={card.label} className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{card.icon}</span>
                <p className="text-gray-500 text-sm">{card.label}</p>
              </div>
              <p className="text-3xl font-bold">{card.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
