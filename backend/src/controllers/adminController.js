import * as adminService from '../services/adminService.js';

/**
 * Admin Controller
 * Handles HTTP requests for admin operations and analytics
 */

/**
 * Get comprehensive statistics
 * GET /api/admin/stats
 */
export const getStats = async (req, res) => {
  try {
    const stats = adminService.getStats();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get order statistics
 * GET /api/admin/stats/orders
 */
export const getOrderStats = async (req, res) => {
  try {
    const stats = adminService.getOrderStats();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get discount statistics
 * GET /api/admin/stats/discounts
 */
export const getDiscountStats = async (req, res) => {
  try {
    const stats = adminService.getDiscountStats();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get product statistics
 * GET /api/admin/stats/products
 */
export const getProductStats = async (req, res) => {
  try {
    const stats = adminService.getProductStats();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get store overview
 * GET /api/admin/overview
 */
export const getStoreOverview = async (req, res) => {
  try {
    const overview = adminService.getStoreOverview();

    res.status(200).json({
      success: true,
      data: overview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
