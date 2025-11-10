import store from '../store/dataStore.js';

/**
 * Cart Service
 * Business logic for cart operations
 */

/**
 * Add item to cart
 */
export const addToCart = (userId, productId, quantity = 1) => {
  // Validate inputs
  if (!userId) {
    throw new Error('User ID is required');
  }

  if (!productId) {
    throw new Error('Product ID is required');
  }

  if (typeof quantity !== 'number' || quantity <= 0) {
    throw new Error('Quantity must be a positive number');
  }

  // Get product
  const product = store.getProduct(productId);
  if (!product) {
    throw new Error('Product not found');
  }

  // Check stock availability
  const cart = store.getCart(userId);
  const existingItem = cart.getItem(productId);
  const totalQuantity = existingItem ? existingItem.quantity + quantity : quantity;

  if (!product.hasStock(totalQuantity)) {
    throw new Error(`Insufficient stock. Only ${product.stock} items available`);
  }

  // Add to cart
  cart.addItem(product, quantity);

  return cart.toJSON();
};

/**
 * Get user's cart
 */
export const getCart = (userId) => {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const cart = store.getCart(userId);
  return cart.toJSON();
};

/**
 * Update item quantity in cart
 */
export const updateCartItem = (userId, productId, quantity) => {
  // Validate inputs
  if (!userId) {
    throw new Error('User ID is required');
  }

  if (!productId) {
    throw new Error('Product ID is required');
  }

  if (typeof quantity !== 'number' || quantity < 0) {
    throw new Error('Quantity must be a non-negative number');
  }

  // Get cart and product
  const cart = store.getCart(userId);
  const product = store.getProduct(productId);

  if (!product) {
    throw new Error('Product not found');
  }

  // Check if item exists in cart
  const existingItem = cart.getItem(productId);
  if (!existingItem) {
    throw new Error('Item not found in cart');
  }

  // Check stock availability for new quantity
  if (quantity > 0 && !product.hasStock(quantity)) {
    throw new Error(`Insufficient stock. Only ${product.stock} items available`);
  }

  // Update quantity
  cart.updateItemQuantity(productId, quantity);

  return cart.toJSON();
};

/**
 * Remove item from cart
 */
export const removeFromCart = (userId, productId) => {
  if (!userId) {
    throw new Error('User ID is required');
  }

  if (!productId) {
    throw new Error('Product ID is required');
  }

  const cart = store.getCart(userId);
  
  // Check if item exists
  const existingItem = cart.getItem(productId);
  if (!existingItem) {
    throw new Error('Item not found in cart');
  }

  cart.removeItem(productId);

  return cart.toJSON();
};

/**
 * Clear entire cart
 */
export const clearCart = (userId) => {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const cart = store.getCart(userId);
  cart.clear();

  return cart.toJSON();
};

/**
 * Get all products (for browsing)
 */
export const getAllProducts = () => {
  return store.getAllProducts().map(product => ({
    id: product.id,
    name: product.name,
    price: product.price,
    description: product.description,
    stock: product.stock,
    imageUrl: product.imageUrl
  }));
};

/**
 * Get product by ID
 */
export const getProduct = (productId) => {
  if (!productId) {
    throw new Error('Product ID is required');
  }

  const product = store.getProduct(productId);
  if (!product) {
    throw new Error('Product not found');
  }

  return {
    id: product.id,
    name: product.name,
    price: product.price,
    description: product.description,
    stock: product.stock,
    imageUrl: product.imageUrl
  };
};
