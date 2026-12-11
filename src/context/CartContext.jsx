import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'smart_basket_cart_v1';

function roundCurrency(amount) {
  return Math.round(Number(amount || 0) * 100) / 100;
}

export function CartProvider({ children }) {
  // Persist cart items in localStorage so refreshing the page keeps the user's basket
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Lightweight toast notification for immediate Add-to-Cart and scanner feedback
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg) => {
    setToastMessage(msg);
  };

  const getAvailableStock = (product) =>
    typeof product?.stock === 'number' ? product.stock : Infinity;

  const addToCart = (product, quantityToAdd = 1) => {
    if (!product || !product.id) return false;

    const qty = Math.floor(Number(quantityToAdd));
    if (!Number.isFinite(qty) || qty <= 0) {
      showToast('Quantity must be at least 1.');
      return false;
    }

    const availableStock = getAvailableStock(product);
    if (availableStock <= 0) {
      showToast(`"${product.name}" is currently out of stock.`);
      return false;
    }

    const existing = cartItems.find((item) => item.id === product.id);
    const currentQty = existing ? existing.quantity : 0;
    if (currentQty + qty > availableStock) {
      showToast(
        `Only ${availableStock} unit(s) of "${product.name}" available in stock.`
      );
      return false;
    }

    const normalizedItem = {
      id: product.id,
      barcode: String(product.barcode || ''),
      name: product.name,
      price: Number(product.price),
      stock: typeof product.stock === 'number' ? product.stock : undefined,
      category: product.category,
      unit: product.unit,
      image: product.image,
    };

    setCartItems((prev) => {
      const found = prev.find((item) => item.id === normalizedItem.id);
      if (found) {
        return prev.map((item) =>
          item.id === normalizedItem.id
            ? {
                ...item,
                ...normalizedItem,
                stock: normalizedItem.stock ?? item.stock,
                quantity: item.quantity + qty,
              }
            : item
        );
      }
      return [...prev, { ...normalizedItem, quantity: qty }];
    });

    showToast(`Added "${product.name}" to your Smart Basket`);
    return true;
  };

  const removeFromCart = (productId) => {
    const target = cartItems.find((item) => item.id === productId);
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
    if (target) {
      showToast(`Removed "${target.name}" from your cart`);
    }
  };

  const updateQuantity = (productId, newQuantity) => {
    const qty = Math.floor(Number(newQuantity));
    if (!Number.isFinite(qty) || qty < 1) {
      showToast('Quantity cannot be less than 1. Use Remove to delete an item.');
      return;
    }
    const target = cartItems.find((item) => item.id === productId);
    if (!target) return;

    const availableStock = getAvailableStock(target);
    if (qty > availableStock) {
      showToast(`Only ${availableStock} unit(s) of "${target.name}" available in stock.`);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const increaseQuantity = (productId) => {
    const target = cartItems.find((item) => item.id === productId);
    if (!target) return;
    const availableStock = getAvailableStock(target);
    if (target.quantity + 1 > availableStock) {
      showToast(`Maximum available stock (${availableStock}) reached for "${target.name}".`);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  // Prevents quantity from becoming zero or negative; removal is explicit via removeFromCart
  const decreaseQuantity = (productId) => {
    const target = cartItems.find((item) => item.id === productId);
    if (!target) return;
    if (target.quantity <= 1) {
      showToast('Minimum quantity is 1. Use Remove to delete this product.');
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
      )
    );
  };

  const clearCart = (silent = false) => {
    setCartItems([]);
    if (!silent) {
      showToast('Shopping cart cleared.');
    }
  };

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () =>
      roundCurrency(
        cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)
      ),
    [cartItems]
  );

  const grandTotal = subtotal;

  const getItemQuantity = (productId) => {
    const found = cartItems.find((item) => item.id === productId);
    return found ? found.quantity : 0;
  };

  const value = {
    cartItems,
    totalItems,
    subtotal,
    grandTotal,
    toastMessage,
    addToCart,
    removeFromCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    getItemQuantity,
    showToast,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
