import { api } from "../api/axios";

const LOCAL_STORAGE_CART_KEY = "cart";
const LOCAL_STORAGE_FOLIO_CART_KEY = "folio_cart";
const LOCAL_STORAGE_AUTH_KEYS = [
  "auth_token",
  "token",
  "user",
  "user_name",
  "user_role",
  "cart",
  "folio_cart",
];

const isAuthenticated = () => Boolean(localStorage.getItem("token"));

const normalizeLocalCartItem = (item) => {
  const product = item.product || {};
  return {
    product_id: item.product_id ?? item.id,
    quantity: Number(item.quantity) || 1,
    product,
  };
};

const normalizeRemoteCartItem = (item) => {
  return {
    id: item.id,
    product_id: item.product_id,
    quantity: Number(item.quantity) || 1,
    product: item.product || {},
  };
};

export const readLocalCart = () => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeLocalCartItem);
  } catch (error) {
    console.error("Failed to read local cart", error);
    return [];
  }
};

export const writeLocalCart = (cart) => {
  const normalized = Array.isArray(cart)
    ? cart.map(normalizeLocalCartItem)
    : [];
  localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(normalized));
};

export const clearLocalCart = () => {
  localStorage.removeItem(LOCAL_STORAGE_CART_KEY);
  localStorage.removeItem(LOCAL_STORAGE_FOLIO_CART_KEY);
};

export const clearAuthStorage = () => {
  LOCAL_STORAGE_AUTH_KEYS.forEach((key) => localStorage.removeItem(key));
};

const clearFolioCart = () => {
  localStorage.removeItem(LOCAL_STORAGE_FOLIO_CART_KEY);
};

export const getRemoteCart = async () => {
  const response = await api.get("user/cart");
  const items = response.data?.cart || [];
  return items.map(normalizeRemoteCartItem);
};

const addRemoteCartItem = async (product_id, quantity) => {
  const payload = { product_id, quantity };
  const response = await api.post("user/cart", payload);
  return normalizeRemoteCartItem(response.data.cart);
};

const updateRemoteCartItem = async (id, quantity) => {
  const payload = { quantity };
  const response = await api.put(`user/cart/${id}`, payload);
  return normalizeRemoteCartItem(response.data.cart);
};

const removeRemoteCartItem = async (id) => {
  await api.delete(`user/cart/${id}`);
};

const clearRemoteCart = async () => {
  await api.delete("user/cart");
};

export const syncCartAfterLogin = async () => {
  if (!isAuthenticated()) {
    return readLocalCart();
  }

  const localCart = readLocalCart();
  const remoteCart = await getRemoteCart();

  if (!localCart.length) {
    writeLocalCart(remoteCart);
    clearFolioCart();
    return remoteCart;
  }

  const remoteMap = new Map(remoteCart.map((item) => [item.product_id, item]));

  for (const localItem of localCart) {
    const existingRemote = remoteMap.get(localItem.product_id);
    if (existingRemote) {
      const quantity = existingRemote.quantity + localItem.quantity;
      await updateRemoteCartItem(existingRemote.id, quantity);
    } else {
      await addRemoteCartItem(localItem.product_id, localItem.quantity);
    }
  }

  const mergedCart = await getRemoteCart();
  writeLocalCart(mergedCart);
  clearFolioCart();
  return mergedCart;
};

export const getCart = async () => {
  if (isAuthenticated()) {
    try {
      const remote = await getRemoteCart();
      writeLocalCart(remote);
      return remote;
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuthStorage();
      }
      console.error("Remote cart load failed", error);
      return readLocalCart();
    }
  }
  return readLocalCart();
};

export const addToCart = async (product, quantity = 1) => {
  if (isAuthenticated()) {
    const remoteCart = await getRemoteCart();
    const existing = remoteCart.find((item) => item.product_id === product.id);
    if (existing) {
      await updateRemoteCartItem(existing.id, existing.quantity + quantity);
    } else {
      await addRemoteCartItem(product.id, quantity);
    }
    const updated = await getRemoteCart();
    writeLocalCart(updated);
    return updated;
  }

  const localCart = readLocalCart();
  const existingIndex = localCart.findIndex(
    (item) => item.product_id === product.id,
  );
  if (existingIndex > -1) {
    localCart[existingIndex].quantity =
      Number(localCart[existingIndex].quantity) + quantity;
  } else {
    localCart.push({ product_id: product.id, quantity, product });
  }
  writeLocalCart(localCart);
  return localCart;
};

export const updateCartItem = async (id, quantity) => {
  if (quantity <= 0) {
    return removeFromCart(id);
  }

  if (isAuthenticated()) {
    const updated = await updateRemoteCartItem(id, quantity);
    const cart = await getRemoteCart();
    writeLocalCart(cart);
    return cart;
  }

  const localCart = readLocalCart().map((item) => {
    if (item.product_id === id) {
      return { ...item, quantity };
    }
    return item;
  });
  writeLocalCart(localCart);
  return localCart;
};

export const removeFromCart = async (id) => {
  if (isAuthenticated()) {
    await removeRemoteCartItem(id);
    const cart = await getRemoteCart();
    writeLocalCart(cart);
    return cart;
  }

  const localCart = readLocalCart().filter((item) => item.product_id !== id);
  writeLocalCart(localCart);
  return localCart;
};

export const clearCart = async () => {
  if (isAuthenticated()) {
    await clearRemoteCart();
  }
  clearLocalCart();
  return [];
};
