import express from 'express';
import * as cartController from '../controllers/cartController.js';

const router = express.Router();

// Product routes
router.get('/products', cartController.getAllProducts);
router.get('/products/:productId', cartController.getProduct);

// Cart routes
router.post('/cart/add', cartController.addToCart);
router.get('/cart/:userId', cartController.getCart);
router.put('/cart/update', cartController.updateCartItem);
router.delete('/cart/remove', cartController.removeFromCart);
router.delete('/cart/clear', cartController.clearCart);

export default router;
