import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('cb_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cb_cart', JSON.stringify(cart));
  }, [cart]);

  function addToCart(product) {
    if (product.stock <= 0) {
      toast.error('Este producto no tiene stock disponible.');
      return;
    }

    const existingItem = cart.find(item => item.produname === product.produname);

    if (existingItem) {
      if (existingItem.cantidad >= product.stock) {
        toast.warning(`Solo hay ${product.stock} unidades en stock.`);
        return;
      }
      toast.success(`+1 ${product.produname} en el pedido`);
      setCart(prev =>
        prev.map(i =>
          i.produname === product.produname
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        )
      );
    } else {
      toast.success(`"${product.produname}" agregado al carrito`);
      setCart(prev => [
        ...prev,
        {
          produname: product.produname,
          precio: product.precio,
          stock: product.stock,
          imagen: product.imagen || '',
          cantidad: 1,
        },
      ]);
    }
  }

  function updateQty(produname, newQty) {
    if (newQty <= 0) {
      removeFromCart(produname);
      return;
    }
    setCart(prev =>
      prev.map(i =>
        i.produname === produname
          ? { ...i, cantidad: Math.min(newQty, i.stock) }
          : i
      )
    );
  }

  function removeFromCart(produname) {
    setCart(prev => prev.filter(i => i.produname !== produname));
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce((acc, item) => acc + item.cantidad, 0);
  const cartTotal = cart.reduce((acc, item) => acc + Number(item.precio) * item.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export default function useCart() {
  return useContext(CartContext);
}