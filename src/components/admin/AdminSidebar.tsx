'use client';

import { Link, usePathname } from '@/i18n/navigation';

const navItems = [
  { href: '/admin' as const, label: 'Панель управления', icon: '📊' },
  { href: '/admin/categories' as const, label: 'Категории', icon: '📁' },
  { href: '/admin/products' as const, label: 'Товары', icon: '📦' },
  { href: '/admin/homepage' as const, label: 'Главная страница', icon: '🏠' },
  { href: '/admin/analytics' as const, label: 'Аналитика', icon: '📈' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white shadow-lg flex-shrink-0 hidden md:flex flex-col">
      <div className="p-6 border-b">
        <Link href="/" className="text-xl font-bold font-playfair">
          SubCulture
        </Link>
        <p className="text-xs text-gray-500 mt-1">Админ панель</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-black text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <span>🌐</span>
          <span>Открыть магазин</span>
        </a>
      </div>
    </aside>
  );
}
