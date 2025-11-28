/**
 * Tests for checkout API
 */

import request from 'supertest';
import app from '../server.js';
import { resetStore } from '../store.js';
import { generateDiscountCode } from '../services/discountService.js';

describe('Checkout API', () => {
  beforeEach(() => {
    resetStore();
  });

  describe('POST /api/checkout', () => {
    test('should process checkout successfully', async () => {
      // Add items to cart
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 2 });
      
      const response = await request(app)
        .post('/api/checkout')
        .send({ userId: 'user1' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.order).toHaveProperty('orderId');
      expect(response.body.order.items.length).toBe(1);
      expect(response.body.order.discountApplied).toBe(false);
    });

    test('should reject empty cart', async () => {
      const response = await request(app)
        .post('/api/checkout')
        .send({ userId: 'user1' });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Cart is empty');
    });

    test('should apply valid discount code', async () => {
      // Generate a discount code
      const discountCode = generateDiscountCode();
      
      // Add items to cart
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      const response = await request(app)
        .post('/api/checkout')
        .send({ userId: 'user1', discountCode: discountCode.code });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.order.discountApplied).toBe(true);
      expect(response.body.order.discount).toBeGreaterThan(0);
      expect(response.body.order.total).toBeLessThan(response.body.order.subtotal);
    });

    test('should reject invalid discount code', async () => {
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      const response = await request(app)
        .post('/api/checkout')
        .send({ userId: 'user1', discountCode: 'INVALID-CODE' });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should reject used discount code', async () => {
      const discountCode = generateDiscountCode();
      
      // First checkout - use the code
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      await request(app)
        .post('/api/checkout')
        .send({ userId: 'user1', discountCode: discountCode.code });
      
      // Second checkout - try to use same code
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user2', productId: 'p1', quantity: 1 });
      
      const response = await request(app)
        .post('/api/checkout')
        .send({ userId: 'user2', discountCode: discountCode.code });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should generate discount code on 5th order', async () => {
      // Place 5 orders
      for (let i = 1; i <= 5; i++) {
        await request(app)
          .post('/api/cart/add')
          .send({ userId: `user${i}`, productId: 'p1', quantity: 1 });
        
        const response = await request(app)
          .post('/api/checkout')
          .send({ userId: `user${i}` });
        
        if (i === 5) {
          expect(response.body.generatedDiscountCode).not.toBeNull();
          expect(response.body.generatedDiscountCode.code).toMatch(/^DISCOUNT-/);
          expect(response.body.generatedDiscountCode.discountPercentage).toBe(10);
        } else {
          expect(response.body.generatedDiscountCode).toBeNull();
        }
      }
    });

    test('should clear cart after checkout', async () => {
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      await request(app)
        .post('/api/checkout')
        .send({ userId: 'user1' });
      
      const cartResponse = await request(app)
        .get('/api/cart/user1');
      
      expect(cartResponse.body.cart.length).toBe(0);
    });
  });
});
