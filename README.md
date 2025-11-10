# Uniblox E-Commerce Platform

A modern, full-stack e-commerce application built with React, Node.js, and Express. Features a comprehensive shopping experience with cart management, checkout, order history, discount codes, and admin dashboard.

## 🚀 Features

### Customer Features
- **Product Catalog** - Browse products with real-time stock information
- **Shopping Cart** - Add, update, and remove items with instant feedback
- **Smart Checkout** - Apply discount codes and complete orders
- **Order History** - View past orders with detailed breakdowns
- **Discount System** - Automatic discount generation every Nth order
- **Responsive Design** - Mobile-friendly interface with hamburger menu
- **Toast Notifications** - Real-time feedback for all actions
- **Skeleton Loaders** - Smooth loading states for better UX

### Admin Features
- **Dashboard Overview** - Key metrics and statistics at a glance
- **Order Management** - View and track all customer orders
- **Discount Analytics** - Monitor discount code usage and effectiveness
- **Product Analytics** - Track inventory, sales, and popular items
- **Revenue Tracking** - Total revenue and order statistics

### Technical Features
- **Error Boundaries** - Graceful error handling prevents app crashes
- **Custom React Hooks** - Reusable logic for cart, fetching, and async operations
- **Component Library** - Consistent UI with reusable components
- **Centralized Configuration** - Single source of truth for constants
- **Type Safety** - PropTypes for runtime type checking
- **Comprehensive Testing** - 206 tests (183 backend + 23 frontend)
- **Clean Architecture** - Separation of concerns with clear structure

## 📁 Project Structure

```
uniblox_assignment/
├── src/                          # Frontend React application
│   ├── components/               # React components
│   │   ├── ui/                   # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   └── ErrorState.jsx
│   │   ├── ErrorBoundary.jsx    # Error boundary component
│   │   ├── Header.jsx
│   │   ├── Layout.jsx
│   │   ├── ProductCard.jsx
│   │   ├── Skeleton.jsx
│   │   └── Toast.jsx
│   ├── constants/                # Configuration and constants
│   │   └── index.js
│   ├── hooks/                    # Custom React hooks
│   │   ├── useAsync.js
│   │   ├── useCart.js
│   │   ├── useFetch.js
│   │   └── index.js
│   ├── pages/                    # Page components
│   │   ├── Admin.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── Orders.jsx
│   │   └── Products.jsx
│   ├── services/                 # API services
│   │   └── api.js
│   ├── tests/                    # Frontend tests
│   │   ├── helpers.test.js
│   │   ├── ProductCard.test.jsx
│   │   ├── Skeleton.test.jsx
│   │   └── setup.js
│   ├── utils/                    # Utility functions
│   │   ├── helpers.js
│   │   └── toast.js
│   ├── App.jsx
│   └── main.jsx
│
├── backend/                      # Backend Node.js/Express API
│   ├── src/
│   │   ├── controllers/         # Route controllers
│   │   ├── models/              # Data models
│   │   ├── routes/              # API routes
│   │   ├── services/            # Business logic
│   │   └── store/               # In-memory data store
│   ├── tests/                   # Backend tests (183 tests)
│   └── server.js
│
├── REFACTORING.md               # Detailed refactoring documentation
├── REFACTORING_SUMMARY.md       # Quick refactoring reference
└── README.md                    # This file
```

## 🛠️ Technology Stack

### Frontend
- **React 19.2.0** - UI framework
- **Vite 7.2.2** - Build tool and dev server
- **React Router 7.1.1** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **Vitest** - Testing framework
- **Testing Library** - React component testing

### Backend
- **Node.js** - JavaScript runtime
- **Express 4.21.2** - Web framework
- **Jest** - Testing framework
- **UUID** - Unique ID generation

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/nbhim12/uniblox-ecommerce.git
cd uniblox_assignment
```

2. **Install dependencies**
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

3. **Set up environment variables**
```bash
# Frontend (.env)
VITE_API_URL=http://localhost:5000/api

# Backend (backend/.env)
PORT=5000
NODE_ENV=development
```

### Running the Application

1. **Start the backend server**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

2. **Start the frontend development server** (in a new terminal)
```bash
npm run dev
# App runs on http://localhost:5173
```

3. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Admin Dashboard: http://localhost:5173/admin

## 🧪 Testing

### Run All Tests
```bash
# Frontend + Backend tests (206 total)
npm test
```

### Run Frontend Tests Only
```bash
npm test
# Runs 23 frontend tests with Vitest
```

### Run Backend Tests Only
```bash
cd backend
npm test
# Runs 183 backend tests with Jest
```

### Test Coverage
```bash
# Frontend coverage
npm run test:coverage

# Backend coverage
cd backend
npm run test:coverage
```

## 📦 Building for Production

### Build Frontend
```bash
npm run build
# Output in dist/ directory
```

### Preview Production Build
```bash
npm run preview
```

## 🔑 Key Features Implementation

### Discount System
- Every Nth order (configurable, default: 10th) receives an automatic discount
- Discount codes are generated with format: `DISCOUNT-{timestamp}`
- Customers can apply discount codes at checkout
- Admin can view discount usage statistics

### Cart Management
- Persistent cart using localStorage and user IDs
- Real-time stock validation
- Quantity adjustments with validation
- Automatic cart synchronization across tabs

### Order Processing
1. Customer adds items to cart
2. Reviews cart with subtotal calculation
3. Applies discount code (optional)
4. Completes checkout
5. Order confirmation with unique order number
6. Discount code generated if eligible
7. Order appears in history

### Admin Dashboard
- **Overview Tab**: Total revenue, orders, products, active discounts
- **Orders Tab**: All orders with filtering and details
- **Discounts Tab**: Usage statistics and effectiveness metrics
- **Products Tab**: Inventory levels and popular products

## 🎨 UI/UX Features

### Components
- **Button**: 4 variants (primary, secondary, danger, ghost), 3 sizes, loading states
- **Card**: Consistent container styling with configurable padding/shadow
- **EmptyState**: User-friendly empty state displays
- **ErrorState**: Consistent error handling with retry functionality
- **Skeleton Loaders**: Smooth loading experience for all data fetching

### Responsive Design
- Mobile-first approach
- Hamburger menu for mobile navigation
- Responsive grids and tables
- Touch-friendly buttons and interactions
- Responsive toast notifications

### Error Handling
- Error boundaries catch React component errors
- Retry buttons for failed API calls
- User-friendly error messages
- Development mode shows detailed error stack traces

## 🔧 Custom Hooks

### `useFetch`
Generic data fetching hook with loading, error states, and retry logic.
```jsx
const { data, loading, error, refetch } = useFetch(fetchFn, dependencies);
```

### `useCart`
Complete cart management with add, update, remove operations.
```jsx
const { cart, loading, addToCart, updateQuantity, removeItem } = useCart();
```

### `useAsync`
Async operation handler for any async function.
```jsx
const { execute, loading, error, data } = useAsync();
```

## 📊 API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID

### Cart
- `GET /api/cart/:userId` - Get user cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item quantity
- `DELETE /api/cart/remove` - Remove item from cart
- `DELETE /api/cart/clear/:userId` - Clear cart

### Checkout
- `POST /api/checkout` - Process checkout and create order
- `GET /api/orders/:orderId` - Get order details
- `GET /api/orders/user/:userId` - Get user orders

### Discount
- `POST /api/discount/validate` - Validate discount code

### Admin
- `GET /api/admin/stats` - Get overview statistics
- `GET /api/admin/stats/orders` - Get order statistics
- `GET /api/admin/stats/discounts` - Get discount statistics
- `GET /api/admin/stats/products` - Get product statistics
- `GET /api/admin/orders` - Get all orders

## 🏗️ Architecture Decisions

### Frontend Architecture
- **Component-Based**: Modular, reusable components
- **Custom Hooks**: Extract and share stateful logic
- **Centralized State**: Cart state managed through custom hook
- **Error Boundaries**: Prevent entire app crashes
- **Constants**: Single source of truth for configuration

### Backend Architecture
- **Layered Architecture**: Controllers → Services → Models → Store
- **In-Memory Store**: Fast, simple data persistence (can be replaced with DB)
- **Model Classes**: Encapsulate data logic and validation
- **Service Layer**: Business logic separation
- **RESTful API**: Standard HTTP methods and status codes

### Why In-Memory Store?
- **Simplicity**: No database setup required
- **Fast Development**: Quick iterations and testing
- **Easy Testing**: Predictable state for tests
- **Production Ready**: Can be replaced with real database without API changes

## 📈 Performance Optimizations

- **Code Splitting**: React.lazy and Suspense for route-based splitting
- **Memoization**: Proper use of useCallback and useMemo in hooks
- **Optimized Renders**: Prevent unnecessary re-renders
- **Efficient State Updates**: Batch updates where possible
- **Lazy Loading**: Images and components load on demand
- **Debouncing**: Search and input operations debounced

## 🔒 Security Considerations

- **Input Validation**: All inputs validated on backend
- **Error Handling**: Sensitive information not exposed in errors
- **CORS**: Configured for production
- **Environment Variables**: Sensitive data in .env files
- **Sanitization**: User inputs sanitized before processing

## 🐛 Known Limitations

- **In-Memory Storage**: Data lost on server restart (by design)
- **No Authentication**: Uses simple user IDs (can be extended)
- **No Payment Gateway**: Checkout is simulated
- **Single Currency**: USD only
- **No Image Uploads**: Products use placeholder icons

## 🚀 Future Enhancements

### Short Term
- [ ] TypeScript migration
- [ ] User authentication and authorization
- [ ] Product images and image management
- [ ] Search and filter functionality
- [ ] Product categories

### Medium Term
- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Wishlist functionality
- [ ] Product reviews and ratings
- [ ] Multi-currency support

### Long Term
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] GraphQL API option
- [ ] Mobile app (React Native)
- [ ] Inventory management system
- [ ] Analytics and reporting

