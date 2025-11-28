/**
 * Discount code service
 * Handles discount code generation and validation logic
 */

import { v4 as uuidv4 } from 'uuid';
import { getDiscountCode, addDiscountCode, markDiscountCodeAsUsed } from '../store.js';

// Configuration: Every nth order gets a discount code
const NTH_ORDER = 5;
const DISCOUNT_PERCENTAGE = 10;

/**
 * Check if an order should receive a discount code
 * @param {number} orderNumber - The order number (1-indexed)
 * @returns {boolean}
 */
export function shouldGenerateDiscountCode(orderNumber) {
  return orderNumber > 0 && orderNumber % NTH_ORDER === 0;
}

/**
 * Generate a new discount code
 * @returns {object} - The generated discount code object
 */
export function generateDiscountCode() {
  const code = `DISCOUNT-${uuidv4().substring(0, 8).toUpperCase()}`;
  
  const discountCode = {
    code,
    used: false,
    createdAt: new Date().toISOString(),
    usedAt: null,
    orderId: null,
    discountPercentage: DISCOUNT_PERCENTAGE
  };
  
  addDiscountCode(discountCode);
  
  return discountCode;
}

/**
 * Validate a discount code
 * @param {string} code - The discount code to validate
 * @returns {object} - { valid: boolean, message: string, discountPercentage: number }
 */
export function validateDiscountCode(code) {
  if (!code) {
    return {
      valid: false,
      message: 'Discount code is required',
      discountPercentage: 0
    };
  }
  
  const discountCode = getDiscountCode(code);
  
  if (!discountCode) {
    return {
      valid: false,
      message: 'Invalid discount code',
      discountPercentage: 0
    };
  }
  
  if (discountCode.used) {
    return {
      valid: false,
      message: 'Discount code has already been used',
      discountPercentage: 0
    };
  }
  
  return {
    valid: true,
    message: 'Discount code is valid',
    discountPercentage: discountCode.discountPercentage
  };
}

/**
 * Apply discount to total amount
 * @param {number} total - The total amount before discount
 * @param {number} discountPercentage - The discount percentage to apply
 * @returns {object} - { discountedTotal, discountAmount }
 */
export function applyDiscount(total, discountPercentage) {
  const discountAmount = (total * discountPercentage) / 100;
  const discountedTotal = total - discountAmount;
  
  return {
    discountedTotal: parseFloat(discountedTotal.toFixed(2)),
    discountAmount: parseFloat(discountAmount.toFixed(2))
  };
}

/**
 * Use a discount code (mark as used)
 * @param {string} code - The discount code to use
 * @param {string} orderId - The order ID that used the code
 */
export function useDiscountCode(code, orderId) {
  return markDiscountCodeAsUsed(code, orderId);
}

/**
 * Get the nth order configuration
 */
export function getNthOrderConfig() {
  return {
    nthOrder: NTH_ORDER,
    discountPercentage: DISCOUNT_PERCENTAGE
  };
}
