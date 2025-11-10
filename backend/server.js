import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cartRoutes from './src/routes/cartRoutes.js';
import discountRoutes from './src/routes/discountRoutes.js';
import checkoutRoutes from './src/routes/checkoutRoutes.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Uniblox Ecommerce API is running',
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api', cartRoutes);
app.use('/api', discountRoutes);
app.use('/api', checkoutRoutes);

app.get('/api', (req, res) => {
  res.json({ 
    message: 'Uniblox Ecommerce API',
    version: '1.0.0',
    endpoints: {
      products: '/api/products',
      cart: '/api/cart',
      discount: '/api/discount',
      checkout: '/api/checkout',
      orders: '/api/orders',
      admin: '/api/admin'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not Found',
    message: `Route ${req.method} ${req.url} not found`
  });
});

// Error handling middleware
app.use((err, req, res) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV}`);
    console.log(`🎯 N-th order for discount: ${process.env.N_TH_ORDER}`);
  });
}

export default app;
