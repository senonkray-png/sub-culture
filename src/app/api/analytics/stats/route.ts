import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();

  // Проверяем авторизацию
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [
    totalPageViews,
    todayPageViews,
    weekPageViews,
    monthPageViews,
    totalProductViews,
    allPageViews,
    topPages,
    topProductViews,
  ] = await Promise.all([
    // Всего просмотров
    supabase.from('page_views').select('*', { count: 'exact', head: true }),
    // Просмотры за сегодня
    supabase.from('page_views').select('*', { count: 'exact', head: true }).gte('created_at', today),
    // Просмотры за неделю
    supabase.from('page_views').select('*', { count: 'exact', head: true }).gte('created_at', sevenDaysAgo),
    // Просмотры за месяц
    supabase.from('page_views').select('*', { count: 'exact', head: true }).gte('created_at', thirtyDaysAgo),
    // Всего просмотров товаров
    supabase.from('product_views').select('*', { count: 'exact', head: true }),
    // Все просмотры за последние 30 дней (для графика и уников)
    supabase.from('page_views').select('visitor_id, created_at').gte('created_at', thirtyDaysAgo).order('created_at'),
    // Топ страниц за 30 дней
    supabase.from('page_views').select('page_path').gte('created_at', thirtyDaysAgo),
    // Все просмотры товаров за 30 дней (с product join)
    supabase.from('product_views').select('product_id, products(name_en, name_ru, name_uk)').gte('created_at', thirtyDaysAgo),
  ]);

  // Уникальные посетители за 30 дней
  const uniqueVisitors30d = new Set(allPageViews.data?.map(v => v.visitor_id) || []).size;

  // Уникальные посетители за сегодня
  const todayViews = allPageViews.data?.filter(v => v.created_at >= today) || [];
  const uniqueVisitorsToday = new Set(todayViews.map(v => v.visitor_id)).size;

  // Просмотры по дням (последние 30 дней)
  const viewsByDay: Record<string, { views: number; visitors: Set<string> }> = {};
  for (const view of allPageViews.data || []) {
    const day = view.created_at.substring(0, 10);
    if (!viewsByDay[day]) viewsByDay[day] = { views: 0, visitors: new Set() };
    viewsByDay[day].views++;
    viewsByDay[day].visitors.add(view.visitor_id);
  }

  const chartData = Object.entries(viewsByDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({
      date,
      views: data.views,
      visitors: data.visitors.size,
    }));

  // Топ-10 страниц
  const pageCounts: Record<string, number> = {};
  for (const row of topPages.data || []) {
    pageCounts[row.page_path] = (pageCounts[row.page_path] || 0) + 1;
  }
  const topPagesArr = Object.entries(pageCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([path, count]) => ({ path, count }));

  // Топ-10 товаров
  const productCounts: Record<string, { count: number; name: string }> = {};
  for (const row of topProductViews.data || []) {
    const pr = row.products as unknown as Record<string, string> | null;
    const name = pr?.name_en || 'Unknown';
    if (!productCounts[row.product_id]) {
      productCounts[row.product_id] = { count: 0, name };
    }
    productCounts[row.product_id].count++;
  }
  const topProductsArr = Object.entries(productCounts)
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, 10)
    .map(([id, data]) => ({ id, name: data.name, count: data.count }));

  return NextResponse.json({
    overview: {
      totalPageViews: totalPageViews.count || 0,
      todayPageViews: todayPageViews.count || 0,
      weekPageViews: weekPageViews.count || 0,
      monthPageViews: monthPageViews.count || 0,
      totalProductViews: totalProductViews.count || 0,
      uniqueVisitors30d,
      uniqueVisitorsToday,
    },
    chartData,
    topPages: topPagesArr,
    topProducts: topProductsArr,
  });
}
