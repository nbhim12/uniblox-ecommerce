import * as cartService from '../services/cartService.js';

/**
 * Cart Controller
 * Handles HTTP requests for cart operations
 */

/**
 * Add item to cart
 * POST /api/cart/add
 */
export const addToCart = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    const cart = cartService.addToCart(userId, productId, quantity);

    res.status(200).json({
      success: true,
      message: 'Item added to cart successfully',
      data: cart
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get user's cart
 * GET /api/cart/:userId
 */
export const getCart = async (req, res) => {
  try {
    const { userId } = req.params;

    const cart = cartService.getCart(userId);

    res.status(200).json({
      success: true,
      data: cart
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Update cart item quantity
 * PUT /api/cart/update
 */
export const updateCartItem = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    const cart = cartService.updateCartItem(userId, productId, quantity);

    res.status(200).json({
      success: true,
      message: 'Cart updated successfully',
      data: cart
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Remove item from cart
 * DELETE /api/cart/remove
 */
export const removeFromCart = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    const cart = cartService.removeFromCart(userId, productId);

    res.status(200).json({
      success: true,
      message: 'Item removed from cart successfully',
      data: cart
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Clear entire cart
 * DELETE /api/cart/clear
 */
export const clearCart = async (req, res) => {
  try {
    const { userId } = req.body;

    const cart = cartService.clearCart(userId);

    res.status(200).json({
      success: true,
      message: 'Cart cleared successfully',
      data: cart
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get all products
 * GET /api/products
 */
export const getAllProducts = async (req, res) => {
  try {
    const products = cartService.getAllProducts();

    res.status(200).json({
      success: true,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get product by ID
 * GET /api/products/:productId
 */
export const getProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = cartService.getProduct(productId);

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};
