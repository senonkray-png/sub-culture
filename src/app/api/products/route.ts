import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import type { ProductInsert } from '@/lib/types/database';

// GET /api/products — получить товары (с фильтрацией)
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const categoryId = searchParams.get('category_id');
  const publishedOnly = searchParams.get('published') === 'true';

  let query = supabase
    .from('products')
    .select('*, product_images(*)')
    .order('sort_order', { ascending: true });

  if (categoryId) {
    query = query.eq('category_id', categoryId);
  }

  if (publishedOnly) {
    query = query.eq('is_published', true);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/products — создать товар
export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const {
    name_en, name_ru, name_uk,
    description_en, description_ru, description_uk,
    price, sizes, category_id, is_published, sort_order
  } = body;

  if (!name_en || !name_ru || !name_uk || !category_id) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const insertData: ProductInsert = {
    name_en, name_ru, name_uk,
    description_en: description_en || '',
    description_ru: description_ru || '',
    description_uk: description_uk || '',
    price: price || 0,
    sizes: sizes || [],
    category_id,
    is_published: is_published ?? false,
    sort_order: sort_order ?? 0,
  };

  const { data, error } = await supabase
    .from('products')
    .insert(insertData)
    .select('*, product_images(*)')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
