'use client';

import { useState, useEffect, useCallback } from 'react';

interface OverviewData {
  totalPageViews: number;
  todayPageViews: number;
  weekPageViews: number;
  monthPageViews: number;
  totalProductViews: number;
  uniqueVisitors30d: number;
  uniqueVisitorsToday: number;
}

interface ChartDay {
  date: string;
  views: number;
  visitors: number;
}

interface TopPage {
  path: string;
  count: number;
}

interface TopProduct {
  id: string;
  name: string;
  count: number;
}

interface AnalyticsData {
  overview: OverviewData;
  chartData: ChartDay[];
  topPages: TopPage[];
  topProducts: TopProduct[];
}

function MiniBarChart({ data }: { data: ChartDay[] }) {
  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-400">
        Нет данных
      </div>
    );
  }

  const maxViews = Math.max(...data.map(d => d.views), 1);

  return (
    <div className="h-48 flex items-end gap-1">
      {data.map((day) => {
        const height = (day.views / maxViews) * 100;
        return (
          <div
            key={day.date}
            className="flex-1 flex flex-col items-center justify-end group relative"
          >
            {/* Тултип */}
            <div className="absolute bottom-full mb-2 hidden group-hover:block bg-black text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
              {day.date}: {day.views} просм., {day.visitors} посет.
            </div>
            <div
              className="w-full bg-black rounded-t-sm min-h-[2px] transition-all hover:bg-gray-700"
              style={{ height: `${Math.max(height, 2)}%` }}
            />
            {/* Показываем дату каждые 7 дней */}
            {data.indexOf(day) % 7 === 0 && (
              <span className="text-[9px] text-gray-400 mt-1 -rotate-45 origin-top-left">
                {day.date.substring(5)}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/analytics/stats');
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      setData(json);
    } catch {
      setError('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error || 'No data'}</p>
      </div>
    );
  }

  const { overview, chartData, topPages, topProducts } = data;

  const statCards = [
    { label: 'Сегодня', value: overview.todayPageViews, sub: `${overview.uniqueVisitorsToday} уник.`, icon: '📊' },
    { label: 'За неделю', value: overview.weekPageViews, icon: '📅' },
    { label: 'За месяц', value: overview.monthPageViews, sub: `${overview.uniqueVisitors30d} уник.`, icon: '📆' },
    { label: 'Всего просмотров', value: overview.totalPageViews, icon: '👁' },
    { label: 'Просмотры товаров', value: overview.totalProductViews, icon: '📦' },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Аналитика</h1>

      {/* Карточки */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow p-5">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{card.icon}</span>
              <p className="text-gray-500 text-sm">{card.label}</p>
            </div>
            <p className="text-3xl font-bold">{card.value.toLocaleString()}</p>
            {card.sub && <p className="text-xs text-gray-400 mt-1">{card.sub}</p>}
          </div>
        ))}
      </div>

      {/* График за 30 дней */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Просмотры за 30 дней</h2>
        <MiniBarChart data={chartData} />
      </div>

      {/* Топ списки */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Топ страниц */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Топ страниц</h2>
          {topPages.length === 0 ? (
            <p className="text-gray-400 text-sm">Нет данных</p>
          ) : (
            <div className="space-y-2">
              {topPages.map((page, i) => (
                <div key={page.path} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs text-gray-400 w-5 flex-shrink-0">{i + 1}.</span>
                    <span className="text-sm text-gray-700 truncate">{page.path}</span>
                  </div>
                  <span className="text-sm font-semibold ml-3 flex-shrink-0">{page.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Топ товаров */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Топ товаров</h2>
          {topProducts.length === 0 ? (
            <p className="text-gray-400 text-sm">Нет данных</p>
          ) : (
            <div className="space-y-2">
              {topProducts.map((product, i) => (
                <div key={product.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs text-gray-400 w-5 flex-shrink-0">{i + 1}.</span>
                    <span className="text-sm text-gray-700 truncate">{product.name}</span>
                  </div>
                  <span className="text-sm font-semibold ml-3 flex-shrink-0">{product.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
