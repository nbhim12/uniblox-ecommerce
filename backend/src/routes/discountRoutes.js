import express from 'express';
import * as discountController from '../controllers/discountController.js';

const router = express.Router();

// Admin routes
router.post('/admin/generate-discount', discountController.generateDiscountCode);
router.get('/admin/discount-codes', discountController.getAllDiscountCodes);

// Public discount routes
router.post('/discount/validate', discountController.validateDiscountCode);
router.post('/discount/apply', discountController.applyDiscount);
router.get('/discount/available', discountController.getAvailableDiscountCodes);
router.get('/discount/:code', discountController.getDiscountCode);

export default router;
