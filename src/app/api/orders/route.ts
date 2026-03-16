import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    customer_name,
    customer_phone,
    customer_city,
    customer_branch,
    payment_method,
    no_call_confirm,
    items,
    save_address,
  } = body;

  // Валидация
  if (!customer_name || !customer_phone || !customer_city || !customer_branch || !payment_method) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
  }

  const total_amount = items.reduce(
    (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
    0
  );

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Используем admin клиент для создания заказа (обходим RLS)
  const admin = createAdminClient();

  // Создаём заказ
  const { data: order, error: orderError } = await admin
    .from('orders')
    .insert({
      user_id: user?.id || null,
      customer_name,
      customer_phone,
      customer_city,
      customer_branch,
      payment_method,
      no_call_confirm: no_call_confirm || false,
      total_amount,
    })
    .select()
    .single();

  if (orderError) {
    return NextResponse.json({ error: orderError.message }, { status: 500 });
  }

  // Создаём позиции заказа
  const orderItems = items.map((item: { productId: string; name: string; size: string | null; quantity: number; price: number }) => ({
    order_id: order.id,
    product_id: item.productId,
    product_name: item.name,
    size: item.size || null,
    quantity: item.quantity,
    price: item.price,
  }));

  const { error: itemsError } = await admin
    .from('order_items')
    .insert(orderItems);

  if (itemsError) {
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  // Сохраняем адрес если пользователь авторизован и выбрал "сохранить"
  if (user && save_address) {
    await admin
      .from('saved_addresses')
      .upsert({
        user_id: user.id,
        customer_name,
        customer_phone,
        customer_city,
        customer_branch,
        is_default: true,
      }, { onConflict: 'user_id' });
  }

  return NextResponse.json({ order_id: order.id, status: 'success' });
}
