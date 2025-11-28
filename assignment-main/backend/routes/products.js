/**
 * Products routes
 * Handles product catalog operations
 */

import express from 'express';
import { getProducts, getProductById } from '../store.js';

const router = express.Router();

/**
 * GET /api/products
 * Get all products
 */
router.get('/', (req, res) => {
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

/**
 * GET /api/products/:id
 * Get product by ID
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const product = getProductById(id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve product',
      error: error.message
    });
  }
});

export default router;
