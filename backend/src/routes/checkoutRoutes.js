import express from 'express';
import * as checkoutController from '../controllers/checkoutController.js';
import * as adminController from '../controllers/adminController.js';

const router = express.Router();

// Checkout routes
router.post('/checkout', checkoutController.processCheckout);

// Order routes
router.get('/orders/:orderId', checkoutController.getOrder);
router.get('/orders/user/:userId', checkoutController.getUserOrders);

// Admin routes
router.get('/admin/orders', checkoutController.getAllOrders);
router.get('/admin/stats', adminController.getStats);
router.get('/admin/stats/orders', adminController.getOrderStats);
router.get('/admin/stats/discounts', adminController.getDiscountStats);
router.get('/admin/stats/products', adminController.getProductStats);
router.get('/admin/overview', adminController.getStoreOverview);

export default router;
