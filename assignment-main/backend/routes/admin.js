/**
 * Admin routes
 * Handles admin operations: statistics and discount code management
 */

import express from 'express';
import { getStatistics, getProducts } from '../store.js';
import { generateDiscountCode, getNthOrderConfig } from '../services/discountService.js';

const router = express.Router();

/**
 * GET /api/admin/stats
 * Get comprehensive statistics
 */
router.get('/stats', (req, res) => {
  try {
    const stats = getStatistics();
    const config = getNthOrderConfig();
    
    res.json({
      success: true,
      statistics: {
        totalOrders: stats.totalOrders,
        totalItemsPurchased: stats.totalItemsPurchased,
        totalPurchaseAmount: stats.totalPurchaseAmount,
        totalDiscountAmount: stats.totalDiscountAmount,
        discountCodes: stats.discountCodes.map(dc => ({
          code: dc.code,
          used: dc.used,
          createdAt: dc.createdAt,
          usedAt: dc.usedAt,
          orderId: dc.orderId,
          discountPercentage: dc.discountPercentage
        })),
        totalDiscountCodes: stats.discountCodes.length,
        usedDiscountCodes: stats.discountCodes.filter(dc => dc.used).length,
        availableDiscountCodes: stats.discountCodes.filter(dc => !dc.used).length
      },
      config: {
        nthOrder: config.nthOrder,
        discountPercentage: config.discountPercentage,
        description: `Every ${config.nthOrder}th order receives a ${config.discountPercentage}% discount code`
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve statistics',
      error: error.message
    });
  }
});

/**
 * POST /api/admin/generate-code
 * Manually generate a discount code (admin function)
 */
router.post('/generate-code', (req, res) => {
  try {
    const discountCode = generateDiscountCode();
    
    res.json({
      success: true,
      message: 'Discount code generated successfully',
      discountCode: {
        code: discountCode.code,
        discountPercentage: discountCode.discountPercentage,
        createdAt: discountCode.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate discount code',
      error: error.message
    });
  }
});

/**
 * GET /api/admin/products
 * Get all products (for admin management)
 */
router.get('/products', (req, res) => {
  try {
    const products = getProducts();
    
    res.json({
      success: true,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
      error: error.message
    });
  }
});

export default router;
