/**
 * Cart routes
 * Handles cart operations: add, view, update, remove
 */

import express from 'express';
import { 
  getCart, 
  addToCart, 
  updateCartItem, 
  removeFromCart,
  getProductById 
} from '../store.js';

const router = express.Router();

/**
 * GET /api/cart/:userId
 * Get user's cart with product details
 */
router.get('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const cart = getCart(userId);
    
    // Enrich cart items with product details
    const enrichedCart = cart.map(item => {
      const product = getProductById(item.productId);
      return {
        ...item,
        product,
        subtotal: product ? parseFloat((product.price * item.quantity).toFixed(2)) : 0
      };
    });
    
    const total = enrichedCart.reduce((sum, item) => sum + item.subtotal, 0);
    
    res.json({
      success: true,
      cart: enrichedCart,
      total: parseFloat(total.toFixed(2)),
      itemCount: cart.reduce((sum, item) => sum + item.quantity, 0)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve cart',
      error: error.message
    });
  }
});

/**
 * POST /api/cart/add
 * Add item to cart
 * Body: { userId, productId, quantity }
 */
router.post('/add', (req, res) => {
  try {
    const { userId, productId, quantity = 1 } = req.body;
    
    // Validation
    if (!userId || !productId) {
      return res.status(400).json({
        success: false,
        message: 'userId and productId are required'
      });
    }
    
    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }
    
    // Check if product exists
    const product = getProductById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    const cart = addToCart(userId, productId, quantity);
    
    res.json({
      success: true,
      message: 'Item added to cart',
      cart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add item to cart',
      error: error.message
    });
  }
});

/**
 * PUT /api/cart/update
 * Update cart item quantity
 * Body: { userId, productId, quantity }
 */
router.put('/update', (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;
    
    // Validation
    if (!userId || !productId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'userId, productId, and quantity are required'
      });
    }
    
    const cart = updateCartItem(userId, productId, quantity);
    
    res.json({
      success: true,
      message: quantity > 0 ? 'Cart updated' : 'Item removed from cart',
      cart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update cart',
      error: error.message
    });
  }
});

/**
 * DELETE /api/cart/remove
 * Remove item from cart
 * Body: { userId, productId }
 */
router.delete('/remove', (req, res) => {
  try {
    const { userId, productId } = req.body;
    
    // Validation
    if (!userId || !productId) {
      return res.status(400).json({
        success: false,
        message: 'userId and productId are required'
      });
    }
    
    const cart = removeFromCart(userId, productId);
    
    res.json({
      success: true,
      message: 'Item removed from cart',
      cart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to remove item from cart',
      error: error.message
    });
  }
});

export default router;
