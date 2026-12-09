import { createContext, useContext, useState } from 'react';
import Toast from 'react-native-toast-message';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  function addToCart(product) {
    if (product.stock <= 0) {
      Toast.show({ type: 'error', text1: 'Sin stock disponible' });
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.produname === product.produname);
      if (existing) {
        if (existing.cantidad >= product.stock) {
          Toast.show({ type: 'info', text1: `Stock máximo: ${product.stock}` });
          return prev;
        }
        Toast.show({ type: 'success', text1: `+1 ${product.produname}` });
        return prev.map(i =>
          i.produname === product.produname
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        );
      }
      Toast.show({ type: 'success', text1: `${product.produname} agregado al carrito` });
      return [
        ...prev,
        {
          produname: product.produname,
          precio: product.precio,
          stock: product.stock,
          imagen: product.imagen || '',
          cantidad: 1,
        },
      ];
    });
  }

  function updateQty(produname, newQty) {
    if (newQty <= 0) {
      setCart(prev => prev.filter(i => i.produname !== produname));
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

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce((acc, i) => acc + i.cantidad, 0);
  const cartTotal = cart.reduce((acc, i) => acc + i.precio * i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ cart, cartCount, cartTotal, addToCart, updateQty, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export default function useCart() {
  return useContext(CartContext);
}