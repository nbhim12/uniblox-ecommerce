import * as discountService from '../src/services/discountService.js';
import store from '../src/store/dataStore.js';

describe('Discount Service', () => {
  beforeEach(() => {
    store.reset();
  });

  describe('shouldGenerateDiscount', () => {
    test('should return true for 5th order', () => {
      expect(discountService.shouldGenerateDiscount(5)).toBe(true);
    });

    test('should return true for 10th order', () => {
      expect(discountService.shouldGenerateDiscount(10)).toBe(true);
    });

    test('should return false for 3rd order', () => {
      expect(discountService.shouldGenerateDiscount(3)).toBe(false);
    });

    test('should return false for 0', () => {
      expect(discountService.shouldGenerateDiscount(0)).toBe(false);
    });

    test('should return true for multiples of 5', () => {
      expect(discountService.shouldGenerateDiscount(15)).toBe(true);
      expect(discountService.shouldGenerateDiscount(20)).toBe(true);
      expect(discountService.shouldGenerateDiscount(25)).toBe(true);
    });
  });

  describe('generateDiscountCode', () => {
    test('should generate discount code with correct properties', () => {
      const result = discountService.generateDiscountCode(5);

      expect(result).toHaveProperty('code');
      expect(result.discount).toBe(10);
      expect(result.orderNumber).toBe(5);
      expect(result.isUsed).toBe(false);
      expect(result.usedBy).toBeNull();
      expect(result.usedAt).toBeNull();
    });

    test('should throw error without order number', () => {
      expect(() => discountService.generateDiscountCode()).toThrow('Order number is required');
    });

    test('should throw error if code already exists for order number', () => {
      discountService.generateDiscountCode(5);

      expect(() => discountService.generateDiscountCode(5))
        .toThrow('already generated');
    });

    test('should generate unique codes', () => {
      const code1 = discountService.generateDiscountCode(5);
      const code2 = discountService.generateDiscountCode(10);

      expect(code1.code).not.toBe(code2.code);
    });
  });

  describe('generateDiscountIfEligible', () => {
    test('should generate discount for 5th order', () => {
      const result = discountService.generateDiscountIfEligible(5);

      expect(result).not.toBeNull();
      expect(result.orderNumber).toBe(5);
    });

    test('should return null for non-eligible order', () => {
      const result = discountService.generateDiscountIfEligible(3);

      expect(result).toBeNull();
    });

    test('should generate for 10th order', () => {
      const result = discountService.generateDiscountIfEligible(10);

      expect(result).not.toBeNull();
      expect(result.orderNumber).toBe(10);
    });
  });

  describe('validateDiscountCode', () => {
    test('should validate existing unused code', () => {
      const generated = discountService.generateDiscountCode(5);

      const result = discountService.validateDiscountCode(generated.code);

      expect(result.code).toBe(generated.code);
      expect(result.isUsed).toBe(false);
    });

    test('should throw error for invalid code', () => {
      expect(() => discountService.validateDiscountCode('INVALID'))
        .toThrow('Invalid discount code');
    });

    test('should throw error without code', () => {
      expect(() => discountService.validateDiscountCode())
        .toThrow('Discount code is required');
    });

    test('should throw error for used code', () => {
      const generated = discountService.generateDiscountCode(5);
      discountService.useDiscountCode(generated.code, 'user-123');

      expect(() => discountService.validateDiscountCode(generated.code))
        .toThrow('already been used');
    });
  });

  describe('applyDiscount', () => {
    test('should calculate 10% discount correctly', () => {
      const generated = discountService.generateDiscountCode(5);

      const result = discountService.applyDiscount(generated.code, 100);

      expect(result.code).toBe(generated.code);
      expect(result.percentage).toBe(10);
      expect(result.amount).toBe(10);
      expect(result.subtotal).toBe(100);
      expect(result.total).toBe(90);
    });

    test('should calculate discount for different amounts', () => {
      const generated = discountService.generateDiscountCode(5);

      const result1 = discountService.applyDiscount(generated.code, 250);
      expect(result1.amount).toBe(25);
      expect(result1.total).toBe(225);

      // Reset and generate new code for next test
      store.reset();
      const generated2 = discountService.generateDiscountCode(5);

      const result2 = discountService.applyDiscount(generated2.code, 99.99);
      expect(result2.amount).toBe(10);
      expect(result2.total).toBe(89.99);
    });

    test('should fail for invalid code', () => {
      expect(() => discountService.applyDiscount('INVALID', 100))
        .toThrow('Invalid discount code');
    });
  });

  describe('useDiscountCode', () => {
    test('should mark code as used', () => {
      const generated = discountService.generateDiscountCode(5);

      const result = discountService.useDiscountCode(generated.code, 'user-123');

      expect(result.isUsed).toBe(true);
      expect(result.usedBy).toBe('user-123');
      expect(result.usedAt).toBeDefined();
    });

    test('should throw error without code', () => {
      expect(() => discountService.useDiscountCode(null, 'user-123'))
        .toThrow('Discount code is required');
    });

    test('should throw error without userId', () => {
      const generated = discountService.generateDiscountCode(5);

      expect(() => discountService.useDiscountCode(generated.code, null))
        .toThrow('User ID is required');
    });

    test('should throw error for invalid code', () => {
      expect(() => discountService.useDiscountCode('INVALID', 'user-123'))
        .toThrow('Invalid discount code');
    });

    test('should throw error if already used', () => {
      const generated = discountService.generateDiscountCode(5);
      discountService.useDiscountCode(generated.code, 'user-123');

      expect(() => discountService.useDiscountCode(generated.code, 'user-456'))
        .toThrow('already been used');
    });
  });

  describe('getAllDiscountCodes', () => {
    test('should return empty array when no codes exist', () => {
      const result = discountService.getAllDiscountCodes();

      expect(result).toEqual([]);
    });

    test('should return all discount codes', () => {
      discountService.generateDiscountCode(5);
      discountService.generateDiscountCode(10);

      const result = discountService.getAllDiscountCodes();

      expect(result).toHaveLength(2);
    });
  });

  describe('getAvailableDiscountCodes', () => {
    test('should return only unused codes', () => {
      const gen1 = discountService.generateDiscountCode(5);
      discountService.generateDiscountCode(10);

      discountService.useDiscountCode(gen1.code, 'user-123');

      const result = discountService.getAvailableDiscountCodes();

      expect(result).toHaveLength(1);
      expect(result[0].isUsed).toBe(false);
    });

    test('should return empty when all codes used', () => {
      const gen1 = discountService.generateDiscountCode(5);
      discountService.useDiscountCode(gen1.code, 'user-123');

      const result = discountService.getAvailableDiscountCodes();

      expect(result).toEqual([]);
    });
  });

  describe('getDiscountCode', () => {
    test('should return discount code details', () => {
      const generated = discountService.generateDiscountCode(5);

      const result = discountService.getDiscountCode(generated.code);

      expect(result.code).toBe(generated.code);
      expect(result.discount).toBe(10);
    });

    test('should throw error for non-existent code', () => {
      expect(() => discountService.getDiscountCode('NONEXISTENT'))
        .toThrow('not found');
    });

    test('should throw error without code', () => {
      expect(() => discountService.getDiscountCode())
        .toThrow('Discount code is required');
    });
  });
});
