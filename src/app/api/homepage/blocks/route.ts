import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/homepage/blocks — получить все блоки-баннеры
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('homepage_blocks')
    .select('*')
    .order('block_number', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
