import * as checkoutService from '../services/checkoutService.js';

/**
 * Checkout Controller
 * Handles HTTP requests for checkout operations
 */

/**
 * Process checkout
 * POST /api/checkout
 */
export const processCheckout = async (req, res) => {
  try {
    const { userId, discountCode } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const result = checkoutService.processCheckout(userId, discountCode);

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        order: result.order,
        generatedDiscount: result.generatedDiscount
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get order by ID
 * GET /api/orders/:orderId
 */
export const getOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = checkoutService.getOrder(orderId);

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get user's orders
 * GET /api/orders/user/:userId
 */
export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = checkoutService.getUserOrders(userId);

    res.status(200).json({
      success: true,
      data: {
        total: orders.length,
        orders
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get all orders (admin)
 * GET /api/admin/orders
 */
export const getAllOrders = async (req, res) => {
  try {
    const orders = checkoutService.getAllOrders();

    res.status(200).json({
      success: true,
      data: {
        total: orders.length,
        orders
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
