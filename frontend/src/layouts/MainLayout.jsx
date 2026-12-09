import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Menu from '../components/Menu';
import CartDrawer from '../components/CartDrawer';
import useCart, { CartProvider } from '../services/useCart';

function LayoutShell({ children }) {
  const [menuVisible, setMenuVisible] = useState(true);
  const {
    cart,
    cartCount,
    drawerOpen,
    setDrawerOpen,
    updateQty,
    removeFromCart,
    clearCart,
  } = useCart();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header onClickMenu={() => setMenuVisible(!menuVisible)} />

      <Menu
        visible={menuVisible}
        cartCount={cartCount}
        onOpenCart={() => setDrawerOpen(true)}
      />

      <main style={{ flex: 1, backgroundColor: 'var(--cb-bg)' }}>
        {children}
      </main>

      <CartDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        onUpdateQty={updateQty}
        onRemove={removeFromCart}
        onClearCart={clearCart}
        onOrderSuccess={() => window.dispatchEvent(new Event('cb-reload-products'))}
      />

      <Footer />
    </div>
  );
}

export default function MainLayout({ children }) {
  return (
    <CartProvider>
      <LayoutShell>{children}</LayoutShell>
    </CartProvider>
  );
}