'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { HomepageBlock, Category, Product, ProductImage } from '@/lib/types/database';
import ImageUpload from '@/components/admin/ImageUpload';

interface FeaturedCategory {
  id: string;
  category_id: string;
  cover_image_url: string | null;
  sort_order: number;
  categories: Category;
}

interface FeaturedProduct {
  id: string;
  product_id: string;
  sort_order: number;
  products: Product & { product_images: ProductImage[] };
}

export default function HomepageBuilderPage() {
  const [blocks, setBlocks] = useState<HomepageBlock[]>([]);
  const [featuredCategories, setFeaturedCategories] = useState<FeaturedCategory[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<FeaturedProduct[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<(Product & { product_images: ProductImage[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Для добавления
  const [showCatPicker, setShowCatPicker] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState(false);

  const supabase = createClient();

  const fetchData = useCallback(async () => {
    const [blocksRes, fcRes, fpRes, catsRes, prodsRes] = await Promise.all([
      supabase.from('homepage_blocks').select('*').order('block_number'),
      supabase.from('homepage_featured_categories').select('*, categories(*)').order('sort_order'),
      supabase.from('homepage_featured_products').select('*, products(*, product_images(*))').order('sort_order'),
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('products').select('*, product_images(*)').eq('is_published', true).order('sort_order'),
    ]);

    setBlocks(blocksRes.data || []);
    setFeaturedCategories((fcRes.data as FeaturedCategory[]) || []);
    setFeaturedProducts((fpRes.data as FeaturedProduct[]) || []);
    setAllCategories(catsRes.data || []);
    setAllProducts((prodsRes.data as (Product & { product_images: ProductImage[] })[]) || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // === Блоки-баннеры ===
  async function updateBlockImage(blockId: string, imageUrl: string | null) {
    setSaving(true);
    await supabase
      .from('homepage_blocks')
      .update({ image_url: imageUrl })
      .eq('id', blockId);
    await fetchData();
    setSaving(false);
  }

  // === Избранные категории ===
  async function addFeaturedCategory(categoryId: string) {
    const exists = featuredCategories.some(fc => fc.category_id === categoryId);
    if (exists) return;

    const items = [
      ...featuredCategories.map((fc, i) => ({
        category_id: fc.category_id,
        cover_image_url: fc.cover_image_url,
        sort_order: i,
      })),
      {
        category_id: categoryId,
        cover_image_url: null,
        sort_order: featuredCategories.length,
      },
    ];

    setSaving(true);
    await saveFeaturedCategories(items);
    setSaving(false);
    setShowCatPicker(false);
  }

  async function removeFeaturedCategory(categoryId: string) {
    const items = featuredCategories
      .filter(fc => fc.category_id !== categoryId)
      .map((fc, i) => ({
        category_id: fc.category_id,
        cover_image_url: fc.cover_image_url,
        sort_order: i,
      }));

    setSaving(true);
    await saveFeaturedCategories(items);
    setSaving(false);
  }

  async function updateCategoryCover(categoryId: string, coverUrl: string | null) {
    const items = featuredCategories.map(fc => ({
      category_id: fc.category_id,
      cover_image_url: fc.category_id === categoryId ? coverUrl : fc.cover_image_url,
      sort_order: fc.sort_order,
    }));

    setSaving(true);
    await saveFeaturedCategories(items);
    setSaving(false);
  }

  async function saveFeaturedCategories(items: { category_id: string; cover_image_url: string | null; sort_order: number }[]) {
    // Удаляем все и вставляем заново
    await supabase.from('homepage_featured_categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (items.length > 0) {
      await supabase.from('homepage_featured_categories').insert(items);
    }
    await fetchData();
  }

  // === Избранные товары ===
  async function addFeaturedProduct(productId: string) {
    const exists = featuredProducts.some(fp => fp.product_id === productId);
    if (exists) return;

    const items = [
      ...featuredProducts.map((fp, i) => ({
        product_id: fp.product_id,
        sort_order: i,
      })),
      {
        product_id: productId,
        sort_order: featuredProducts.length,
      },
    ];

    setSaving(true);
    await saveFeaturedProducts(items);
    setSaving(false);
    setShowProductPicker(false);
  }

  async function removeFeaturedProduct(productId: string) {
    const items = featuredProducts
      .filter(fp => fp.product_id !== productId)
      .map((fp, i) => ({
        product_id: fp.product_id,
        sort_order: i,
      }));

    setSaving(true);
    await saveFeaturedProducts(items);
    setSaving(false);
  }

  async function saveFeaturedProducts(items: { product_id: string; sort_order: number }[]) {
    await supabase.from('homepage_featured_products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (items.length > 0) {
      await supabase.from('homepage_featured_products').insert(items);
    }
    await fetchData();
  }

  const blockLabels: Record<number, string> = {
    1: 'Блок 1 — Главный баннер',
    2: 'Блок 2 — Полноэкранное изображение',
    4: 'Блок 4 — Полноэкранное изображение',
    5: 'Блок 5 — Полноэкранное изображение',
    7: 'Блок 7 — Полноэкранное изображение',
    8: 'Блок 8 — Нижний баннер',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Конструктор главной</h1>
        {saving && <span className="text-sm text-gray-500 animate-pulse">Сохранение...</span>}
      </div>

      {/* ====== БЛОКИ-БАННЕРЫ (1, 2) ====== */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold border-b pb-2">Баннеры (верх)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blocks.filter(b => [1, 2].includes(b.block_number)).map(block => (
            <div key={block.id} className="bg-white rounded-xl shadow p-4">
              <p className="text-sm font-medium text-gray-700 mb-2">{blockLabels[block.block_number]}</p>
              <ImageUpload
                currentUrl={block.image_url}
                folder="banners"
                onUpload={(url) => updateBlockImage(block.id, url)}
                onRemove={() => updateBlockImage(block.id, null)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ====== БЛОК 3 — ИЗБРАННЫЕ КАТЕГОРИИ ====== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-lg font-semibold">Блок 3 — Избранные категории</h2>
          <button
            onClick={() => setShowCatPicker(true)}
            className="bg-black text-white px-3 py-1.5 rounded-lg text-sm hover:bg-gray-800 transition-colors"
          >
            + Добавить
          </button>
        </div>

        {featuredCategories.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400">
            Нет избранных категорий. Добавьте категории для отображения на главной.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {featuredCategories.map(fc => (
              <div key={fc.id} className="bg-white rounded-xl shadow p-3 relative group">
                <button
                  onClick={() => removeFeaturedCategory(fc.category_id)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  ×
                </button>
                <ImageUpload
                  currentUrl={fc.cover_image_url}
                  folder="homepage-categories"
                  onUpload={(url) => updateCategoryCover(fc.category_id, url)}
                  onRemove={() => updateCategoryCover(fc.category_id, null)}
                />
                <p className="text-sm font-medium text-center mt-2">{fc.categories.name_en}</p>
                <p className="text-xs text-gray-500 text-center">{fc.categories.name_ru}</p>
              </div>
            ))}
          </div>
        )}

        {/* Category Picker Modal */}
        {showCatPicker && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[70vh] overflow-y-auto">
              <div className="p-4 border-b flex items-center justify-between">
                <h3 className="font-bold">Выбрать категорию</h3>
                <button onClick={() => setShowCatPicker(false)} className="text-gray-500 hover:text-black">✕</button>
              </div>
              <div className="p-2">
                {allCategories
                  .filter(c => !featuredCategories.some(fc => fc.category_id === c.id))
                  .map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => addFeaturedCategory(cat.id)}
                      className="w-full text-left px-4 py-3 hover:bg-gray-100 rounded-lg flex items-center gap-3 transition-colors"
                    >
                      {cat.image_url ? (
                        <img src={cat.image_url} alt="" className="w-8 h-8 rounded object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-gray-200 flex items-center justify-center text-xs">📁</div>
                      )}
                      <div>
                        <p className="text-sm font-medium">{cat.name_en}</p>
                        <p className="text-xs text-gray-500">{cat.name_ru}</p>
                      </div>
                    </button>
                  ))}
                {allCategories.filter(c => !featuredCategories.some(fc => fc.category_id === c.id)).length === 0 && (
                  <p className="text-center text-gray-400 py-4 text-sm">Все категории уже добавлены</p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ====== БЛОКИ-БАННЕРЫ (4, 5) ====== */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold border-b pb-2">Баннеры (середина)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blocks.filter(b => [4, 5].includes(b.block_number)).map(block => (
            <div key={block.id} className="bg-white rounded-xl shadow p-4">
              <p className="text-sm font-medium text-gray-700 mb-2">{blockLabels[block.block_number]}</p>
              <ImageUpload
                currentUrl={block.image_url}
                folder="banners"
                onUpload={(url) => updateBlockImage(block.id, url)}
                onRemove={() => updateBlockImage(block.id, null)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ====== БЛОК 6 — ИЗБРАННЫЕ ТОВАРЫ ====== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-lg font-semibold">Блок 6 — Избранные товары</h2>
          <button
            onClick={() => setShowProductPicker(true)}
            className="bg-black text-white px-3 py-1.5 rounded-lg text-sm hover:bg-gray-800 transition-colors"
          >
            + Добавить
          </button>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400">
            Нет избранных товаров. Добавьте товары для главной.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featuredProducts.map(fp => {
              const firstImg = fp.products.product_images?.sort((a, b) => a.sort_order - b.sort_order)[0];
              return (
                <div key={fp.id} className="bg-white rounded-xl shadow p-3 relative group">
                  <button
                    onClick={() => removeFeaturedProduct(fp.product_id)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  >
                    ×
                  </button>
                  {firstImg ? (
                    <img src={firstImg.image_url} alt="" className="w-full h-24 object-cover rounded-lg" />
                  ) : (
                    <div className="w-full h-24 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">📦</div>
                  )}
                  <p className="text-sm font-medium text-center mt-2">{fp.products.name_en}</p>
                  <p className="text-xs text-gray-500 text-center">${fp.products.price}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Product Picker Modal */}
        {showProductPicker && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[70vh] overflow-y-auto">
              <div className="p-4 border-b flex items-center justify-between">
                <h3 className="font-bold">Выбрать товар</h3>
                <button onClick={() => setShowProductPicker(false)} className="text-gray-500 hover:text-black">✕</button>
              </div>
              <div className="p-2">
                {allProducts
                  .filter(p => !featuredProducts.some(fp => fp.product_id === p.id))
                  .map(product => {
                    const firstImg = product.product_images?.sort((a, b) => a.sort_order - b.sort_order)[0];
                    return (
                      <button
                        key={product.id}
                        onClick={() => addFeaturedProduct(product.id)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-100 rounded-lg flex items-center gap-3 transition-colors"
                      >
                        {firstImg ? (
                          <img src={firstImg.image_url} alt="" className="w-8 h-8 rounded object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded bg-gray-200 flex items-center justify-center text-xs">📦</div>
                        )}
                        <div>
                          <p className="text-sm font-medium">{product.name_en}</p>
                          <p className="text-xs text-gray-500">${product.price}</p>
                        </div>
                      </button>
                    );
                  })}
                {allProducts.filter(p => !featuredProducts.some(fp => fp.product_id === p.id)).length === 0 && (
                  <p className="text-center text-gray-400 py-4 text-sm">Больше нет товаров для добавления</p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ====== БЛОКИ-БАННЕРЫ (7, 8) ====== */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold border-b pb-2">Баннеры (низ)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blocks.filter(b => [7, 8].includes(b.block_number)).map(block => (
            <div key={block.id} className="bg-white rounded-xl shadow p-4">
              <p className="text-sm font-medium text-gray-700 mb-2">{blockLabels[block.block_number]}</p>
              <ImageUpload
                currentUrl={block.image_url}
                folder="banners"
                onUpload={(url) => updateBlockImage(block.id, url)}
                onRemove={() => updateBlockImage(block.id, null)}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
