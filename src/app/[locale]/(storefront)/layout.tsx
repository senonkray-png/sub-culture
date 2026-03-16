import Header from '@/components/storefront/Header';
import Footer from '@/components/storefront/Footer';
import PageViewTracker from '@/components/storefront/PageViewTracker';
import { CartProvider } from '@/lib/cart-context';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <PageViewTracker />
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </CartProvider>
  );
}
