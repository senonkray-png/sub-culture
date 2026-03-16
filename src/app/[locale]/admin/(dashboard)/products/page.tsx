'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Category, ProductWithImages } from '@/lib/types/database';
import ImageUpload from '@/components/admin/ImageUpload';

interface ProductForm {
  name_en: string;
  name_ru: string;
  name_uk: string;
  description_en: string;
  description_ru: string;
  description_uk: string;
  price: number;
  sizes: string[];
  category_id: string;
  is_published: boolean;
  sort_order: number;
}

const emptyForm: ProductForm = {
  name_en: '',
  name_ru: '',
  name_uk: '',
  description_en: '',
  description_ru: '',
  description_uk: '',
  price: 0,
  sizes: [],
  category_id: '',
  is_published: false,
  sort_order: 0,
};

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'ONE SIZE'];

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductWithImages[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const supabase = createClient();

  const fetchData = useCallback(async () => {
    const [productsRes, categoriesRes] = await Promise.all([
      supabase
        .from('products')
        .select('*, product_images(*)')
        .order('sort_order', { ascending: true }),
      supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true }),
    ]);
    setProducts((productsRes.data as ProductWithImages[]) || []);
    setCategories(categoriesRes.data || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function openCreate() {
    setForm({ ...emptyForm, category_id: categories[0]?.id || '' });
    setImageUrls([]);
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(product: ProductWithImages) {
    setForm({
      name_en: product.name_en,
      name_ru: product.name_ru,
      name_uk: product.name_uk,
      description_en: product.description_en,
      description_ru: product.description_ru,
      description_uk: product.description_uk,
      price: product.price,
      sizes: product.sizes,
      category_id: product.category_id,
      is_published: product.is_published,
      sort_order: product.sort_order,
    });
    setImageUrls(
      product.product_images
        .sort((a, b) => a.sort_order - b.sort_order)
        .map(img => img.image_url)
    );
    setEditingId(product.id);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    if (editingId) {
      // Обновляем товар
      const { error } = await supabase
        .from('products')
        .update(form)
        .eq('id', editingId);

      if (error) {
        alert('Error: ' + error.message);
        setSaving(false);
        return;
      }

      // Обновляем изображения: удаляем старые, вставляем новые
      await supabase.from('product_images').delete().eq('product_id', editingId);
      if (imageUrls.length > 0) {
        await supabase.from('product_images').insert(
          imageUrls.map((url, i) => ({
            product_id: editingId,
            image_url: url,
            sort_order: i,
          }))
        );
      }
    } else {
      // Создаём товар
      const { data, error } = await supabase
        .from('products')
        .insert(form)
        .select()
        .single();

      if (error) {
        alert('Error: ' + error.message);
        setSaving(false);
        return;
      }

      // Добавляем изображения
      if (data && imageUrls.length > 0) {
        await supabase.from('product_images').insert(
          imageUrls.map((url, i) => ({
            product_id: data.id,
            image_url: url,
            sort_order: i,
          }))
        );
      }
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setImageUrls([]);
    fetchData();
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить этот товар?')) return;

    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert('Error: ' + error.message);
      return;
    }
    fetchData();
  }

  async function togglePublished(product: ProductWithImages) {
    await supabase
      .from('products')
      .update({ is_published: !product.is_published })
      .eq('id', product.id);
    fetchData();
  }

  function toggleSize(size: string) {
    setForm(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size],
    }));
  }

  function getCategoryName(categoryId: string) {
    const cat = categories.find(c => c.id === categoryId);
    return cat ? cat.name_en : '—';
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Товары</h1>
        <button
          onClick={openCreate}
          disabled={categories.length === 0}
          className="bg-black text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          + Добавить
        </button>
      </div>

      {categories.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
          <p className="text-yellow-800 text-sm">Сначала создайте хотя бы одну категорию.</p>
        </div>
      )}

      {/* Модальная форма */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-bold mb-4">
                {editingId ? 'Редактировать товар' : 'Новый товар'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Names */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Название (EN) *</label>
                    <input
                      value={form.name_en}
                      onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Название (RU) *</label>
                    <input
                      value={form.name_ru}
                      onChange={(e) => setForm({ ...form, name_ru: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Название (UK) *</label>
                    <input
                      value={form.name_uk}
                      onChange={(e) => setForm({ ...form, name_uk: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                {/* Descriptions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Описание (EN)</label>
                    <textarea
                      value={form.description_en}
                      onChange={(e) => setForm({ ...form, description_en: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Описание (RU)</label>
                    <textarea
                      value={form.description_ru}
                      onChange={(e) => setForm({ ...form, description_ru: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Описание (UK)</label>
                    <textarea
                      value={form.description_uk}
                      onChange={(e) => setForm({ ...form, description_uk: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Price + Category + Sort */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Цена ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Категория *</label>
                    <select
                      value={form.category_id}
                      onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name_en}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Порядок сортировки</label>
                    <input
                      type="number"
                      value={form.sort_order}
                      onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                {/* Sizes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Доступные размеры</label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          form.sizes.includes(size)
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Published */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Опубликовано (видно в магазине)</span>
                </label>

                {/* Images (до 5) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Фото ({imageUrls.length}/5)
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {imageUrls.map((url, i) => (
                      <div key={i} className="relative group">
                        <img src={url} alt="" className="w-full h-24 object-cover rounded-lg" />
                        <button
                          type="button"
                          onClick={() => setImageUrls(prev => prev.filter((_, idx) => idx !== i))}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {imageUrls.length < 5 && (
                      <ImageUpload
                        folder="products"
                        onUpload={(url) => setImageUrls(prev => [...prev, url])}
                      />
                    )}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-black text-white py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
                  >
                    {saving ? 'Сохранение...' : editingId ? 'Обновить' : 'Создать'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setEditingId(null); }}
                    className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    Отмена
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Таблица товаров */}
      {products.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-12 text-center">
          <p className="text-gray-400 text-lg">Товаров пока нет</p>
          <p className="text-gray-400 text-sm mt-1">Создайте первый товар</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Фото</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Название</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Категория</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Цена</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Статус</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Просмотры</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => {
                const firstImage = product.product_images
                  .sort((a, b) => a.sort_order - b.sort_order)[0];
                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      {firstImage ? (
                        <img src={firstImage.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-xs">
                          📦
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-sm">{product.name_en}</div>
                      <div className="text-xs text-gray-500">
                        {product.sizes.length > 0 ? product.sizes.join(', ') : 'Нет размеров'}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-sm text-gray-500">
                      {getCategoryName(product.category_id)}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">${product.price}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <button
                        onClick={() => togglePublished(product)}
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          product.is_published
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {product.is_published ? 'Опубликован' : 'Черновик'}
                      </button>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-sm text-gray-500">
                      {product.view_count}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openEdit(product)}
                        className="text-sm text-blue-600 hover:text-blue-800 mr-3"
                      >
                        Изменить
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-sm text-red-600 hover:text-red-800"
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
