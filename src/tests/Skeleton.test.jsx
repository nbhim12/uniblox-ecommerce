import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { 
  ProductCardSkeleton, 
  CartItemSkeleton, 
  OrderCardSkeleton,
  StatCardSkeleton,
  TableRowSkeleton 
} from '../components/Skeleton';

describe('Skeleton Components', () => {
  describe('ProductCardSkeleton', () => {
    it('should render loading skeleton', () => {
      const { container } = render(<ProductCardSkeleton />);
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
    });

    it('should have card structure', () => {
      const { container } = render(<ProductCardSkeleton />);
      expect(container.querySelector('.bg-white')).toBeInTheDocument();
      expect(container.querySelector('.rounded-lg')).toBeInTheDocument();
    });
  });

  describe('CartItemSkeleton', () => {
    it('should render loading skeleton', () => {
      const { container } = render(<CartItemSkeleton />);
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
    });

    it('should have item layout', () => {
      const { container } = render(<CartItemSkeleton />);
      expect(container.querySelector('.flex')).toBeInTheDocument();
    });
  });

  describe('OrderCardSkeleton', () => {
    it('should render loading skeleton', () => {
      const { container } = render(<OrderCardSkeleton />);
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
    });

    it('should have card structure', () => {
      const { container } = render(<OrderCardSkeleton />);
      expect(container.querySelector('.bg-white')).toBeInTheDocument();
    });
  });

  describe('StatCardSkeleton', () => {
    it('should render loading skeleton', () => {
      const { container } = render(<StatCardSkeleton />);
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
    });

    it('should have gradient background', () => {
      const { container } = render(<StatCardSkeleton />);
      expect(container.querySelector('.bg-gradient-to-br')).toBeInTheDocument();
    });
  });

  describe('TableRowSkeleton', () => {
    it('should render with default 4 columns', () => {
      const { container } = render(<TableRowSkeleton />);
      const cells = container.querySelectorAll('td');
      expect(cells).toHaveLength(4);
    });

    it('should render with custom column count', () => {
      const { container } = render(<TableRowSkeleton columns={6} />);
      const cells = container.querySelectorAll('td');
      expect(cells).toHaveLength(6);
    });

    it('should have animate-pulse class', () => {
      const { container } = render(<TableRowSkeleton />);
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
    });
  });

  describe('Multiple Skeletons', () => {
    it('should render multiple product skeletons', () => {
      const { container } = render(
        <>
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </>
      );
      const skeletons = container.querySelectorAll('.animate-pulse');
      expect(skeletons.length).toBeGreaterThanOrEqual(3);
    });
  });
});
