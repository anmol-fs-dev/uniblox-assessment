/**
 * Tests for discount service
 */

import {
  shouldGenerateDiscountCode,
  generateDiscountCode,
  validateDiscountCode,
  applyDiscount,
  useDiscountCode,
  getNthOrderConfig
} from '../services/discountService.js';
import { resetStore, getDiscountCodes } from '../store.js';

describe('Discount Service', () => {
  beforeEach(() => {
    resetStore();
  });

  describe('shouldGenerateDiscountCode', () => {
    test('should return true for 5th order', () => {
      expect(shouldGenerateDiscountCode(5)).toBe(true);
    });

    test('should return true for 10th order', () => {
      expect(shouldGenerateDiscountCode(10)).toBe(true);
    });

    test('should return false for 1st order', () => {
      expect(shouldGenerateDiscountCode(1)).toBe(false);
    });

    test('should return false for 3rd order', () => {
      expect(shouldGenerateDiscountCode(3)).toBe(false);
    });

    test('should return false for 0 orders', () => {
      expect(shouldGenerateDiscountCode(0)).toBe(false);
    });
  });

  describe('generateDiscountCode', () => {
    test('should generate a valid discount code', () => {
      const code = generateDiscountCode();
      
      expect(code).toHaveProperty('code');
      expect(code).toHaveProperty('used');
      expect(code).toHaveProperty('createdAt');
      expect(code).toHaveProperty('discountPercentage');
      expect(code.used).toBe(false);
      expect(code.discountPercentage).toBe(10);
      expect(code.code).toMatch(/^DISCOUNT-/);
    });

    test('should add code to store', () => {
      generateDiscountCode();
      const codes = getDiscountCodes();
      expect(codes.length).toBe(1);
    });

    test('should generate unique codes', () => {
      const code1 = generateDiscountCode();
      const code2 = generateDiscountCode();
      expect(code1.code).not.toBe(code2.code);
    });
  });

  describe('validateDiscountCode', () => {
    test('should validate a valid unused code', () => {
      const code = generateDiscountCode();
      const validation = validateDiscountCode(code.code);
      
      expect(validation.valid).toBe(true);
      expect(validation.discountPercentage).toBe(10);
    });

    test('should reject empty code', () => {
      const validation = validateDiscountCode('');
      expect(validation.valid).toBe(false);
      expect(validation.message).toBe('Discount code is required');
    });

    test('should reject invalid code', () => {
      const validation = validateDiscountCode('INVALID-CODE');
      expect(validation.valid).toBe(false);
      expect(validation.message).toBe('Invalid discount code');
    });

    test('should reject used code', () => {
      const code = generateDiscountCode();
      useDiscountCode(code.code, 'order-123');
      
      const validation = validateDiscountCode(code.code);
      expect(validation.valid).toBe(false);
      expect(validation.message).toBe('Discount code has already been used');
    });
  });

  describe('applyDiscount', () => {
    test('should apply 10% discount correctly', () => {
      const result = applyDiscount(100, 10);
      expect(result.discountedTotal).toBe(90);
      expect(result.discountAmount).toBe(10);
    });

    test('should handle decimal amounts', () => {
      const result = applyDiscount(79.99, 10);
      expect(result.discountedTotal).toBe(71.99);
      expect(result.discountAmount).toBe(8);
    });

    test('should round to 2 decimal places', () => {
      const result = applyDiscount(33.33, 10);
      expect(result.discountedTotal).toBe(30);
      expect(result.discountAmount).toBe(3.33);
    });
  });

  describe('useDiscountCode', () => {
    test('should mark code as used', () => {
      const code = generateDiscountCode();
      useDiscountCode(code.code, 'order-123');
      
      const validation = validateDiscountCode(code.code);
      expect(validation.valid).toBe(false);
    });
  });

  describe('getNthOrderConfig', () => {
    test('should return correct configuration', () => {
      const config = getNthOrderConfig();
      expect(config.nthOrder).toBe(5);
      expect(config.discountPercentage).toBe(10);
    });
  });
});
