import * as discountService from '../services/discountService.js';

/**
 * Discount Controller
 * Handles HTTP requests for discount code operations
 */

/**
 * Generate discount code manually (admin)
 * POST /api/admin/generate-discount
 */
export const generateDiscountCode = async (req, res) => {
  try {
    const { orderNumber } = req.body;

    if (!orderNumber) {
      return res.status(400).json({
        success: false,
        message: 'Order number is required'
      });
    }

    const discountCode = discountService.generateDiscountCode(orderNumber);

    res.status(201).json({
      success: true,
      message: 'Discount code generated successfully',
      data: discountCode
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Validate discount code
 * POST /api/discount/validate
 */
export const validateDiscountCode = async (req, res) => {
  try {
    const { code } = req.body;

    const discountCode = discountService.validateDiscountCode(code);

    res.status(200).json({
      success: true,
      message: 'Discount code is valid',
      data: discountCode
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Apply discount to cart
 * POST /api/discount/apply
 */
export const applyDiscount = async (req, res) => {
  try {
    const { code, subtotal } = req.body;

    if (!subtotal || subtotal <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid subtotal is required'
      });
    }

    const result = discountService.applyDiscount(code, subtotal);

    res.status(200).json({
      success: true,
      message: 'Discount applied successfully',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get all discount codes (admin)
 * GET /api/admin/discount-codes
 */
export const getAllDiscountCodes = async (req, res) => {
  try {
    const discountCodes = discountService.getAllDiscountCodes();

    res.status(200).json({
      success: true,
      data: {
        total: discountCodes.length,
        codes: discountCodes
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get available discount codes
 * GET /api/discount/available
 */
export const getAvailableDiscountCodes = async (req, res) => {
  try {
    const discountCodes = discountService.getAvailableDiscountCodes();

    res.status(200).json({
      success: true,
      data: {
        total: discountCodes.length,
        codes: discountCodes
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get discount code details
 * GET /api/discount/:code
 */
export const getDiscountCode = async (req, res) => {
  try {
    const { code } = req.params;

    const discountCode = discountService.getDiscountCode(code);

    res.status(200).json({
      success: true,
      data: discountCode
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};
