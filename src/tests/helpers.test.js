import { describe, it, expect, beforeEach } from 'vitest';
import { userUtils, formatCurrency, formatDate } from '../utils/helpers';
import { STORAGE_KEYS } from '../constants';

describe('userUtils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getUserId', () => {
    it('should generate and store a user ID if none exists', () => {
      const userId = userUtils.getUserId();
      expect(userId).toBeTruthy();
      expect(typeof userId).toBe('string');
      expect(userId.startsWith('user-')).toBe(true);
    });

    it('should return the same user ID on subsequent calls', () => {
      const userId1 = userUtils.getUserId();
      const userId2 = userUtils.getUserId();
      expect(userId1).toBe(userId2);
    });

    it('should retrieve existing user ID from localStorage', () => {
      localStorage.setItem('ecommerce_user_id', 'user-existing-123');
      const userId = userUtils.getUserId();
      expect(userId).toBe('user-existing-123');
    });
  });
});

describe('formatCurrency', () => {
  it('should format numbers as currency', () => {
    expect(formatCurrency(10)).toBe('$10.00');
    expect(formatCurrency(99.99)).toBe('$99.99');
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
  });

  it('should handle zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('should round to 2 decimal places', () => {
    expect(formatCurrency(10.999)).toBe('$11.00');
    expect(formatCurrency(10.001)).toBe('$10.00');
  });

  it('should handle negative numbers', () => {
    expect(formatCurrency(-50.25)).toBe('-$50.25');
  });
});

describe('formatDate', () => {
  it('should format date objects', () => {
    const date = new Date('2025-01-15T10:30:00');
    const formatted = formatDate(date);
    expect(formatted).toContain('January');
    expect(formatted).toContain('15');
    expect(formatted).toContain('2025');
  });

  it('should format date strings', () => {
    const dateString = '2025-01-15T10:30:00';
    const formatted = formatDate(dateString);
    expect(formatted).toContain('January');
    expect(formatted).toContain('15');
    expect(formatted).toContain('2025');
  });

  it('should handle invalid dates', () => {
    const result = formatDate('invalid-date');
    expect(result).toBe('Invalid Date');
  });
});
