# Uniblox Ecommerce Store

An ecommerce store application with cart management, checkout functionality, and discount code system. Every nth order automatically generates a 10% discount code.

## 🏗️ Architecture

```
uniblox_assignment/
├── backend/               # Node.js + Express API
│   ├── src/
│   │   ├── controllers/   # Request handlers
│   │   ├── services/      # Business logic
│   │   ├── routes/        # API routes
│   │   ├── models/        # Data models
│   │   ├── store/         # In-memory data store
│   │   ├── middleware/    # Custom middleware
│   │   └── utils/         # Helper functions
│   ├── tests/             # Unit & integration tests
│   └── server.js          # Entry point
└── src/                   # React frontend (Vite)
```

## 🚀 Quick Start

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

4. Start development server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to root directory:
```bash
cd ..
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📡 API Endpoints

### Cart Management
- `POST /api/cart/add` - Add items to cart
- `GET /api/cart/:userId` - Get user's cart
- `PUT /api/cart/update` - Update cart item quantity
- `DELETE /api/cart/remove` - Remove item from cart

### Checkout
- `POST /api/checkout` - Process order with optional discount code

### Admin
- `POST /api/admin/generate-discount` - Generate discount code
- `GET /api/admin/stats` - Get analytics (purchases, discounts)

### Health Check
- `GET /health` - Server health status

## 🧪 Testing

Run unit tests:
```bash
cd backend
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

Run tests in watch mode:
```bash
npm run test:watch
```

## 🔧 Configuration

Environment variables (`.env`):

```
PORT=5000                    # Server port
NODE_ENV=development         # Environment
N_TH_ORDER=5                 # Every 5th order gets discount
DISCOUNT_PERCENTAGE=10       # 10% discount
```

## 📋 Features

### Implemented
- ✅ Add items to cart
- ✅ View and manage cart
- ✅ Checkout with discount validation
- ✅ Automatic discount code generation (every nth order)
- ✅ Admin analytics dashboard
- ✅ In-memory data store
- ✅ Unit tests

### Business Rules
- Discount code is generated automatically on every nth order
- Each discount code can be used only once
- Discount applies to the entire order, not individual items
- Discount codes expire after use

## 🗄️ Data Models

### Product
```javascript
{
  id: string,
  name: string,
  price: number,
  description: string,
  stock: number
}
```

### Cart
```javascript
{
  userId: string,
  items: [
    {
      productId: string,
      quantity: number,
      price: number
    }
  ],
  updatedAt: timestamp
}
```

### Order
```javascript
{
  orderId: string,
  userId: string,
  items: array,
  subtotal: number,
  discount: number,
  total: number,
  discountCode: string | null,
  orderNumber: number,
  createdAt: timestamp
}
```

### DiscountCode
```javascript
{
  code: string,
  discount: 10,
  isUsed: boolean,
  createdAt: timestamp,
  usedBy: string | null,
  usedAt: timestamp | null,
  orderNumber: number
}
```

## 🛠️ Tech Stack

**Backend:**
- Node.js
- Express.js
- In-memory store (no database)
- Jest (testing)

**Frontend:**
- React 19
- Vite 7
- React Router
- Axios