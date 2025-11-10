import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProductCard from '../components/ProductCard';

// Mock the API
vi.mock('../services/api', () => ({
  cartAPI: {
    addToCart: vi.fn(),
  },
}));

// Mock toast
vi.mock('../utils/toast', () => ({
  showToast: vi.fn(),
}));

// Mock userUtils
vi.mock('../utils/helpers', () => ({
  userUtils: {
    getUserId: () => 'test-user-123',
  },
  formatCurrency: (amount) => `$${amount.toFixed(2)}`,
}));

import { cartAPI } from '../services/api';

describe('ProductCard', () => {
  const mockProduct = {
    id: 'prod-1',
    name: 'Test Product',
    description: 'This is a test product description',
    price: 99.99,
    stock: 10,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render product information', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('This is a test product description')).toBeInTheDocument();
    expect(screen.getByText('$99.99')).toBeInTheDocument();
  });

  it('should show in stock status when stock is available', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText(/In Stock/i)).toBeInTheDocument();
    expect(screen.getByText(/10/i)).toBeInTheDocument();
  });

  it('should show out of stock when stock is 0', () => {
    const outOfStockProduct = { ...mockProduct, stock: 0 };
    render(<ProductCard product={outOfStockProduct} />);
    
    expect(screen.getAllByText('Out of Stock').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Out of Stock/i })).toBeDisabled();
  });

  it('should show low stock warning when stock is less than 5', () => {
    const lowStockProduct = { ...mockProduct, stock: 3 };
    render(<ProductCard product={lowStockProduct} />);
    
    expect(screen.getByText(/Only.*3.*left/i)).toBeInTheDocument();
  });

  it('should allow quantity adjustment', () => {
    render(<ProductCard product={mockProduct} />);
    
    const quantityInput = screen.getByRole('spinbutton');
    
    expect(quantityInput).toHaveValue(1);
    
    // Change value directly
    fireEvent.change(quantityInput, { target: { value: '2' } });
    expect(quantityInput).toHaveValue(2);
  });

  it('should not allow quantity below 1', () => {
    render(<ProductCard product={mockProduct} />);
    
    const quantityInput = screen.getByRole('spinbutton');
    
    expect(quantityInput).toHaveValue(1);
    expect(quantityInput).toHaveAttribute('min', '1');
  });

  it('should not allow quantity above stock', () => {
    const limitedProduct = { ...mockProduct, stock: 2 };
    render(<ProductCard product={limitedProduct} />);
    
    const quantityInput = screen.getByRole('spinbutton');
    
    expect(quantityInput).toHaveAttribute('max', '2');
  });

  it('should call addToCart API when Add to Cart is clicked', async () => {
    cartAPI.addToCart.mockResolvedValue({ success: true });

    render(<ProductCard product={mockProduct} />);
    
    const addToCartBtn = screen.getByText('Add to Cart');
    fireEvent.click(addToCartBtn);

    await waitFor(() => {
      expect(cartAPI.addToCart).toHaveBeenCalledWith('test-user-123', 'prod-1', 1);
    });
  });

  it('should show loading state when adding to cart', async () => {
    cartAPI.addToCart.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

    render(<ProductCard product={mockProduct} />);
    
    const addToCartBtn = screen.getByText('Add to Cart');
    fireEvent.click(addToCartBtn);

    expect(screen.getByText('Adding...')).toBeInTheDocument();
  });
});
