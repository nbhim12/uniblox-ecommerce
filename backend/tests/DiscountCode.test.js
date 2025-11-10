import DiscountCode from '../src/models/DiscountCode.js';

describe('DiscountCode Model', () => {
  describe('Constructor', () => {
    test('should create discount code with valid data', () => {
      const discountData = {
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      };

      const discountCode = new DiscountCode(discountData);

      expect(discountCode.code).toBe('DISC123');
      expect(discountCode.discount).toBe(10);
      expect(discountCode.orderNumber).toBe(5);
      expect(discountCode.isUsed).toBe(false);
      expect(discountCode.usedBy).toBeNull();
      expect(discountCode.usedAt).toBeNull();
      expect(discountCode.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('markAsUsed', () => {
    test('should mark discount code as used', () => {
      const discountCode = new DiscountCode({
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      });

      discountCode.markAsUsed('user-123');

      expect(discountCode.isUsed).toBe(true);
      expect(discountCode.usedBy).toBe('user-123');
      expect(discountCode.usedAt).toBeInstanceOf(Date);
    });

    test('should throw error if already used', () => {
      const discountCode = new DiscountCode({
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      });

      discountCode.markAsUsed('user-123');

      expect(() => discountCode.markAsUsed('user-456')).toThrow('Discount code has already been used');
    });
  });

  describe('isValid', () => {
    test('should return true for unused code', () => {
      const discountCode = new DiscountCode({
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      });

      expect(discountCode.isValid()).toBe(true);
    });

    test('should return false for used code', () => {
      const discountCode = new DiscountCode({
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      });

      discountCode.markAsUsed('user-123');

      expect(discountCode.isValid()).toBe(false);
    });
  });

  describe('generateCode', () => {
    test('should generate a unique code with order number', () => {
      const code1 = DiscountCode.generateCode(5);
      const code2 = DiscountCode.generateCode(10);

      expect(code1).toMatch(/^DISC[A-Z0-9]{6}-5$/);
      expect(code2).toMatch(/^DISC[A-Z0-9]{6}-10$/);
      expect(code1).not.toBe(code2);
    });

    test('should generate codes with correct format', () => {
      const code = DiscountCode.generateCode(1);

      expect(code).toHaveLength(12); // DISC + 6 chars + - + order number
      expect(code.startsWith('DISC')).toBe(true);
    });
  });

  describe('validate', () => {
    test('should validate correct discount code data', () => {
      const data = {
        code: 'DISC123',
        discount: 10
      };

      const result = DiscountCode.validate(data);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should fail validation for missing code', () => {
      const data = {
        discount: 10
      };

      const result = DiscountCode.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Discount code is required and must be a string');
    });

    test('should fail validation for invalid discount', () => {
      const data = {
        code: 'DISC123',
        discount: 150
      };

      const result = DiscountCode.validate(data);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Discount must be a number between 0 and 100');
    });

    test('should fail validation for negative discount', () => {
      const data = {
        code: 'DISC123',
        discount: -5
      };

      const result = DiscountCode.validate(data);

      expect(result.isValid).toBe(false);
    });
  });

  describe('toJSON', () => {
    test('should return discount code data as plain object', () => {
      const discountCode = new DiscountCode({
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      });

      const json = discountCode.toJSON();

      expect(json).toMatchObject({
        code: 'DISC123',
        discount: 10,
        orderNumber: 5,
        isUsed: false,
        usedBy: null,
        usedAt: null
      });
      expect(json.createdAt).toBeInstanceOf(Date);
    });

    test('should include usage info when used', () => {
      const discountCode = new DiscountCode({
        code: 'DISC123',
        discount: 10,
        orderNumber: 5
      });

      discountCode.markAsUsed('user-123');
      const json = discountCode.toJSON();

      expect(json.isUsed).toBe(true);
      expect(json.usedBy).toBe('user-123');
      expect(json.usedAt).toBeInstanceOf(Date);
    });
  });
});
