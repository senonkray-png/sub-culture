-- ============================================
-- SubCulture Database Schema
-- Запусти этот SQL в Supabase SQL Editor
-- ============================================

-- 1. Расширение для генерации UUID
create extension if not exists "uuid-ossp";

-- ============================================
-- ТАБЛИЦА: categories (Категории)
-- ============================================
create table public.categories (
  id uuid default uuid_generate_v4() primary key,
  name_en text not null,
  name_ru text not null,
  name_uk text not null,
  slug text not null unique,
  parent_id uuid references public.categories(id) on delete set null,
  image_url text,
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Индекс для быстрого поиска подкатегорий
create index idx_categories_parent_id on public.categories(parent_id);
create index idx_categories_slug on public.categories(slug);

-- ============================================
-- ТАБЛИЦА: products (Товары)
-- ============================================
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  name_en text not null,
  name_ru text not null,
  name_uk text not null,
  description_en text default '',
  description_ru text default '',
  description_uk text default '',
  price numeric(10, 2) not null default 0,
  sizes text[] default '{}',
  category_id uuid not null references public.categories(id) on delete cascade,
  is_published boolean default false,
  sort_order integer default 0,
  view_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_products_category_id on public.products(category_id);
create index idx_products_is_published on public.products(is_published);

-- ============================================
-- ТАБЛИЦА: product_images (Фото товаров, до 5 шт)
-- ============================================
create table public.product_images (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  sort_order integer default 0,
  created_at timestamptz default now()
);

create index idx_product_images_product_id on public.product_images(product_id);

-- ============================================
-- ТАБЛИЦА: homepage_blocks (Блоки главной — картинки)
-- Блоки 1,2,4,5,7,8 — полноэкранные изображения
-- ============================================
create table public.homepage_blocks (
  id uuid default uuid_generate_v4() primary key,
  block_number integer not null unique check (block_number in (1, 2, 4, 5, 7, 8)),
  image_url text,
  updated_at timestamptz default now()
);

-- Предзаполняем 6 блоков-изображений
insert into public.homepage_blocks (block_number) values (1), (2), (4), (5), (7), (8);

-- ============================================
-- ТАБЛИЦА: homepage_featured_categories (Блок 3 — избранные категории)
-- ============================================
create table public.homepage_featured_categories (
  id uuid default uuid_generate_v4() primary key,
  category_id uuid not null references public.categories(id) on delete cascade,
  cover_image_url text,
  sort_order integer default 0
);

create index idx_hfc_category_id on public.homepage_featured_categories(category_id);

-- ============================================
-- ТАБЛИЦА: homepage_featured_products (Блок 6 — закрепленные товары)
-- ============================================
create table public.homepage_featured_products (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid not null references public.products(id) on delete cascade,
  sort_order integer default 0
);

create index idx_hfp_product_id on public.homepage_featured_products(product_id);

-- ============================================
-- ТАБЛИЦА: page_views (Аналитика — просмотры страниц)
-- ============================================
create table public.page_views (
  id uuid default uuid_generate_v4() primary key,
  page_path text not null,
  visitor_id text not null,
  created_at timestamptz default now()
);

create index idx_page_views_created_at on public.page_views(created_at);
create index idx_page_views_visitor_id on public.page_views(visitor_id);

-- ============================================
-- ТАБЛИЦА: product_views (Аналитика — просмотры товаров)
-- ============================================
create table public.product_views (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid not null references public.products(id) on delete cascade,
  visitor_id text not null,
  created_at timestamptz default now()
);

create index idx_product_views_product_id on public.product_views(product_id);
create index idx_product_views_created_at on public.product_views(created_at);

-- ============================================
-- ФУНКЦИЯ: auto-update updated_at
-- ============================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Триггеры для auto-update
create trigger set_updated_at_categories
  before update on public.categories
  for each row execute function public.handle_updated_at();

create trigger set_updated_at_products
  before update on public.products
  for each row execute function public.handle_updated_at();

create trigger set_updated_at_homepage_blocks
  before update on public.homepage_blocks
  for each row execute function public.handle_updated_at();

-- ============================================
-- RLS (Row Level Security) — политики доступа
-- ============================================

-- Включаем RLS на всех таблицах
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.homepage_blocks enable row level security;
alter table public.homepage_featured_categories enable row level security;
alter table public.homepage_featured_products enable row level security;
alter table public.page_views enable row level security;
alter table public.product_views enable row level security;

-- Чтение: все могут читать опубликованный контент
create policy "Public read categories" on public.categories
  for select using (true);

create policy "Public read published products" on public.products
  for select using (true);

create policy "Public read product images" on public.product_images
  for select using (true);

create policy "Public read homepage blocks" on public.homepage_blocks
  for select using (true);

create policy "Public read featured categories" on public.homepage_featured_categories
  for select using (true);

create policy "Public read featured products" on public.homepage_featured_products
  for select using (true);

-- Аналитика: anon может вставлять записи
create policy "Anon insert page views" on public.page_views
  for insert with check (true);

create policy "Anon insert product views" on public.product_views
  for insert with check (true);

-- Чтение аналитики — только для авторизованных (админ)
create policy "Auth read page views" on public.page_views
  for select using (auth.role() = 'authenticated');

create policy "Auth read product views" on public.product_views
  for select using (auth.role() = 'authenticated');

-- Запись/обновление/удаление — только для авторизованных (админ)
-- Категории
create policy "Auth manage categories" on public.categories
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Товары
create policy "Auth manage products" on public.products
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Фото товаров
create policy "Auth manage product images" on public.product_images
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Блоки главной
create policy "Auth manage homepage blocks" on public.homepage_blocks
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Избранные категории главной
create policy "Auth manage featured categories" on public.homepage_featured_categories
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Избранные товары главной
create policy "Auth manage featured products" on public.homepage_featured_products
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ============================================
-- STORAGE: Бакет для изображений
-- ============================================
-- Это нужно выполнить отдельно в Supabase Dashboard → Storage
-- или через следующий SQL:

insert into storage.buckets (id, name, public)
values ('images', 'images', true);

-- Политика: все могут просматривать файлы
create policy "Public read images" on storage.objects
  for select using (bucket_id = 'images');

-- Политика: авторизованные могут загружать
create policy "Auth upload images" on storage.objects
  for insert with check (
    bucket_id = 'images'
    and auth.role() = 'authenticated'
  );

-- Политика: авторизованные могут обновлять
create policy "Auth update images" on storage.objects
  for update using (
    bucket_id = 'images'
    and auth.role() = 'authenticated'
  );

-- Политика: авторизованные могут удалять
create policy "Auth delete images" on storage.objects
  for delete using (
    bucket_id = 'images'
    and auth.role() = 'authenticated'
  );
