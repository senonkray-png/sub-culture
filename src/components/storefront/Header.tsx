'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';
import CartDrawer from '@/components/storefront/CartDrawer';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/lib/cart-context';
import LogoImage from '@/components/shared/LogoImage';

interface UserInfo {
  user: { id: string; email: string } | null;
  isAdmin: boolean;
}

export default function Header() {
  const t = useTranslations('nav');
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo>({ user: null, isAdmin: false });
  const { totalItems } = useCart();

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => setUserInfo(data))
      .catch(() => {});
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserInfo({ user: null, isAdmin: false });
    window.location.href = '/';
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <LogoImage width={36} height={36} className="invert" />
            <span className="text-white text-xl font-playfair font-bold tracking-wider">
              SubCulture
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-white/80 hover:text-white text-sm uppercase tracking-wider transition-colors">
              {t('home')}
            </Link>
            <Link href="/catalog" className="text-white/80 hover:text-white text-sm uppercase tracking-wider transition-colors">
              {t('catalog')}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {/* Admin */}
            {userInfo.isAdmin && (
              <Link
                href="/admin"
                className="text-white/50 hover:text-white text-xs transition-colors hidden md:block"
                title="Админ панель"
              >
                ⚙️
              </Link>
            )}

            {/* Wishlist (только для авторизованных) */}
            {userInfo.user && (
              <Link
                href="/wishlist"
                className="text-white/70 hover:text-white transition-colors relative"
                title="♡"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </Link>
            )}

            {/* Cart */}
            <button
              onClick={() => setCartOpen(true)}
              className="text-white/70 hover:text-white transition-colors relative"
              title="Cart"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-white text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </button>

            {/* Account */}
            {userInfo.user ? (
              <div className="flex items-center gap-2">
                <span className="text-white/60 text-xs hidden md:block max-w-[120px] truncate">
                  {userInfo.user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-white/70 hover:text-white text-sm transition-colors"
                  title="Выйти"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="text-white/70 hover:text-white text-sm transition-colors"
                title="Войти"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            )}

            <LanguageSwitcher />

            {/* Mobile burger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-white p-2"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-black/95 border-t border-white/10">
            <nav className="flex flex-col items-center gap-6 py-8">
              <Link href="/" onClick={() => setMenuOpen(false)} className="text-white text-lg uppercase tracking-wider">
                {t('home')}
              </Link>
              <Link href="/catalog" onClick={() => setMenuOpen(false)} className="text-white text-lg uppercase tracking-wider">
                {t('catalog')}
              </Link>

              {userInfo.isAdmin && (
                <Link href="/admin" onClick={() => setMenuOpen(false)} className="text-white/50 text-sm uppercase tracking-wider">
                  ⚙️ Админ панель
                </Link>
              )}

              {userInfo.user && (
                <Link href="/wishlist" onClick={() => setMenuOpen(false)} className="text-white text-lg uppercase tracking-wider">
                  ♡
                </Link>
              )}

              {userInfo.user ? (
                <button
                  onClick={() => { setMenuOpen(false); handleLogout(); }}
                  className="text-white/70 text-sm uppercase tracking-wider"
                >
                  Выйти ({userInfo.user.email})
                </button>
              ) : (
                <Link href="/auth/login" onClick={() => setMenuOpen(false)} className="text-white text-lg uppercase tracking-wider">
                  Войти
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
