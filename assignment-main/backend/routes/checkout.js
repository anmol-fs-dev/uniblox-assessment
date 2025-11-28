/**
 * Checkout routes
 * Handles order processing and discount code validation
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { 
  getCart, 
  clearCart, 
  addOrder, 
  getOrderCount,
  getProductById 
} from '../store.js';
import {
  validateDiscountCode,
  applyDiscount,
  useDiscountCode,
  shouldGenerateDiscountCode,
  generateDiscountCode
} from '../services/discountService.js';

const router = express.Router();

/**
 * POST /api/checkout
 * Process checkout and create order
 * Body: { userId, discountCode (optional) }
 */
router.post('/', (req, res) => {
  try {
    const { userId, discountCode } = req.body;
    
    // Validation
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required'
      });
    }
    
    // Get user's cart
    const cart = getCart(userId);
    
    if (cart.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }
    
    // Calculate cart total
    let total = 0;
    const orderItems = cart.map(item => {
      const product = getProductById(item.productId);
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }
      const subtotal = product.price * item.quantity;
      total += subtotal;
      
      return {
        productId: item.productId,
        productName: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal: parseFloat(subtotal.toFixed(2))
      };
    });
    
    total = parseFloat(total.toFixed(2));
    
    // Validate and apply discount code if provided
    let discountAmount = 0;
    let finalTotal = total;
    let discountApplied = false;
    let discountValidation = null;
    
    if (discountCode) {
      discountValidation = validateDiscountCode(discountCode);
      
      if (!discountValidation.valid) {
        return res.status(400).json({
          success: false,
          message: discountValidation.message
        });
      }
      
      // Apply discount
      const discountResult = applyDiscount(total, discountValidation.discountPercentage);
      discountAmount = discountResult.discountAmount;
      finalTotal = discountResult.discountedTotal;
      discountApplied = true;
    }
    
    // Create order
    const orderId = uuidv4();
    const order = {
      orderId,
      userId,
      items: orderItems,
      subtotal: total,
      discount: discountAmount,
      total: finalTotal,
      discountCode: discountApplied ? discountCode : null,
      timestamp: new Date().toISOString()
    };
    
    addOrder(order);
    
    // Mark discount code as used if applied
    if (discountApplied) {
      useDiscountCode(discountCode, orderId);
    }
    
    // Clear user's cart
    clearCart(userId);
    
    // Check if this order should generate a discount code
    const orderCount = getOrderCount();
    let newDiscountCode = null;
    
    if (shouldGenerateDiscountCode(orderCount)) {
      newDiscountCode = generateDiscountCode();
    }
    
    // Response
    res.json({
      success: true,
      message: 'Order placed successfully',
      order: {
        orderId: order.orderId,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        total: order.total,
        discountApplied,
        timestamp: order.timestamp
      },
      generatedDiscountCode: newDiscountCode ? {
        code: newDiscountCode.code,
        discountPercentage: newDiscountCode.discountPercentage,
        message: `Congratulations! You've received a ${newDiscountCode.discountPercentage}% discount code for your next order!`
      } : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process checkout',
      error: error.message
    });
  }
});

export default router;
