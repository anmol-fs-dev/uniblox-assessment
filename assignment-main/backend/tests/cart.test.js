/**
 * Tests for cart API
 */

import request from 'supertest';
import app from '../server.js';
import { resetStore } from '../store.js';

describe('Cart API', () => {
  beforeEach(() => {
    resetStore();
  });

  describe('GET /api/cart/:userId', () => {
    test('should return empty cart for new user', async () => {
      const response = await request(app)
        .get('/api/cart/user1');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.cart).toEqual([]);
      expect(response.body.total).toBe(0);
      expect(response.body.itemCount).toBe(0);
    });

    test('should return cart with items', async () => {
      // Add item first
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 2 });
      
      const response = await request(app)
        .get('/api/cart/user1');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.cart.length).toBe(1);
      expect(response.body.cart[0].quantity).toBe(2);
      expect(response.body.itemCount).toBe(2);
    });
  });

  describe('POST /api/cart/add', () => {
    test('should add item to cart', async () => {
      const response = await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.cart.length).toBe(1);
    });

    test('should increment quantity for existing item', async () => {
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      const response = await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 2 });
      
      expect(response.status).toBe(200);
      expect(response.body.cart.length).toBe(1);
      expect(response.body.cart[0].quantity).toBe(3);
    });

    test('should reject missing userId', async () => {
      const response = await request(app)
        .post('/api/cart/add')
        .send({ productId: 'p1', quantity: 1 });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('should reject invalid product', async () => {
      const response = await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'invalid', quantity: 1 });
      
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    test('should reject zero quantity', async () => {
      const response = await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 0 });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/cart/update', () => {
    test('should update item quantity', async () => {
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      const response = await request(app)
        .put('/api/cart/update')
        .send({ userId: 'user1', productId: 'p1', quantity: 5 });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.cart[0].quantity).toBe(5);
    });

    test('should remove item when quantity is 0', async () => {
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      const response = await request(app)
        .put('/api/cart/update')
        .send({ userId: 'user1', productId: 'p1', quantity: 0 });
      
      expect(response.status).toBe(200);
      expect(response.body.cart.length).toBe(0);
    });
  });

  describe('DELETE /api/cart/remove', () => {
    test('should remove item from cart', async () => {
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 1 });
      
      const response = await request(app)
        .delete('/api/cart/remove')
        .send({ userId: 'user1', productId: 'p1' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.cart.length).toBe(0);
    });

    test('should reject missing parameters', async () => {
      const response = await request(app)
        .delete('/api/cart/remove')
        .send({ userId: 'user1' });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});
