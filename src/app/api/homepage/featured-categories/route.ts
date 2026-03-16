import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/homepage/featured-categories
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('homepage_featured_categories')
    .select('*, categories(*)')
    .order('sort_order', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// PUT /api/homepage/featured-categories — полная замена списка
export async function PUT(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { items } = await request.json();

  // Удаляем все текущие
  await supabase.from('homepage_featured_categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  // Вставляем новые
  if (items && items.length > 0) {
    const { error } = await supabase
      .from('homepage_featured_categories')
      .insert(
        items.map((item: { category_id: string; cover_image_url: string | null; sort_order: number }) => ({
          category_id: item.category_id,
          cover_image_url: item.cover_image_url,
          sort_order: item.sort_order,
        }))
      );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  // Возвращаем обновлённый список
  const { data } = await supabase
    .from('homepage_featured_categories')
    .select('*, categories(*)')
    .order('sort_order', { ascending: true });

  return NextResponse.json(data);
}
