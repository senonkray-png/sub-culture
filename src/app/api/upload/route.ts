import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// POST /api/upload — загрузить файл в Supabase Storage
export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const folder = formData.get('folder') as string | null;

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  // Генерируем уникальное имя файла
  const ext = file.name.split('.').pop();
  const fileName = `${folder || 'misc'}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: urlData } = supabase.storage
    .from('images')
    .getPublicUrl(fileName);

  return NextResponse.json({ url: urlData.publicUrl }, { status: 201 });
}

// DELETE /api/upload — удалить файл из Storage
export async function DELETE(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { path } = await request.json();

  if (!path) {
    return NextResponse.json({ error: 'No path provided' }, { status: 400 });
  }

  // Извлекаем путь файла из полного URL
  const storagePath = path.includes('/storage/v1/object/public/images/')
    ? path.split('/storage/v1/object/public/images/')[1]
    : path;

  const { error } = await supabase.storage
    .from('images')
    .remove([storagePath]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
