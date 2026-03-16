import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// POST /api/products/[id]/images — добавить фото к товару
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Проверяем, что у товара < 5 фото
  const { count } = await supabase
    .from('product_images')
    .select('*', { count: 'exact', head: true })
    .eq('product_id', id);

  if (count !== null && count >= 5) {
    return NextResponse.json({ error: 'Maximum 5 images per product' }, { status: 400 });
  }

  const { image_url, sort_order } = await request.json();

  if (!image_url) {
    return NextResponse.json({ error: 'image_url is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('product_images')
    .insert({ product_id: id, image_url, sort_order: sort_order ?? (count ?? 0) })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}

// DELETE /api/products/[id]/images — удалить фото товара
export async function DELETE(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { image_id } = await request.json();

  if (!image_id) {
    return NextResponse.json({ error: 'image_id is required' }, { status: 400 });
  }

  const { error } = await supabase
    .from('product_images')
    .delete()
    .eq('id', image_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
