import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/products/[id]
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select('*, product_images(*)')
    .eq('id', id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(data);
}

// PATCH /api/products/[id]
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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

  const updateData: Record<string, unknown> = {};
  if (name_en !== undefined) updateData.name_en = name_en;
  if (name_ru !== undefined) updateData.name_ru = name_ru;
  if (name_uk !== undefined) updateData.name_uk = name_uk;
  if (description_en !== undefined) updateData.description_en = description_en;
  if (description_ru !== undefined) updateData.description_ru = description_ru;
  if (description_uk !== undefined) updateData.description_uk = description_uk;
  if (price !== undefined) updateData.price = price;
  if (sizes !== undefined) updateData.sizes = sizes;
  if (category_id !== undefined) updateData.category_id = category_id;
  if (is_published !== undefined) updateData.is_published = is_published;
  if (sort_order !== undefined) updateData.sort_order = sort_order;

  const { data, error } = await supabase
    .from('products')
    .update(updateData)
    .eq('id', id)
    .select('*, product_images(*)')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// DELETE /api/products/[id]
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
