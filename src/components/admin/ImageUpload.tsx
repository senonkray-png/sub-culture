'use client';

import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Category } from '@/lib/types/database';

interface ImageUploadProps {
  currentUrl?: string | null;
  folder: string;
  onUpload: (url: string) => void;
  onRemove?: () => void;
  className?: string;
}

export default function ImageUpload({ currentUrl, folder, onUpload, onRemove, className = '' }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);

  const handleUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const supabase = createClient();

    const ext = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

    const { error } = await supabase.storage.from('images').upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      alert('Upload error: ' + error.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from('images').getPublicUrl(fileName);
    setPreview(urlData.publicUrl);
    onUpload(urlData.publicUrl);
    setUploading(false);
  }, [folder, onUpload]);

  return (
    <div className={`${className}`}>
      {preview ? (
        <div className="relative group">
          <img src={preview} alt="Preview" className="w-full h-32 object-cover rounded-lg" />
          {onRemove && (
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                onRemove();
              }}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ×
            </button>
          )}
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors">
          {uploading ? (
            <span className="text-sm text-gray-500">Uploading...</span>
          ) : (
            <>
              <span className="text-2xl text-gray-400">+</span>
              <span className="text-xs text-gray-500 mt-1">Upload image</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}

// ===== Вспомогательные компоненты =====

export function CategorySelect({
  categories,
  value,
  onChange,
  excludeId,
}: {
  categories: Category[];
  value: string | null;
  onChange: (id: string | null) => void;
  excludeId?: string;
}) {
  const filtered = categories.filter(c => c.id !== excludeId);

  return (
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value || null)}
      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none"
    >
      <option value="">— No parent (root) —</option>
      {filtered.map((cat) => (
        <option key={cat.id} value={cat.id}>
          {cat.name_en}
        </option>
      ))}
    </select>
  );
}
