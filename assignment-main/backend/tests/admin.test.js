/**
 * Tests for admin API
 */

import request from 'supertest';
import app from '../server.js';
import { resetStore } from '../store.js';
import { generateDiscountCode } from '../services/discountService.js';

describe('Admin API', () => {
  beforeEach(() => {
    resetStore();
  });

  describe('GET /api/admin/stats', () => {
    test('should return initial statistics', async () => {
      const response = await request(app)
        .get('/api/admin/stats');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.statistics.totalOrders).toBe(0);
      expect(response.body.statistics.totalItemsPurchased).toBe(0);
      expect(response.body.statistics.totalPurchaseAmount).toBe(0);
      expect(response.body.statistics.totalDiscountAmount).toBe(0);
    });

    test('should return statistics after orders', async () => {
      // Place an order
      await request(app)
        .post('/api/cart/add')
        .send({ userId: 'user1', productId: 'p1', quantity: 2 });
      
      await request(app)
        .post('/api/checkout')
        .send({ userId: 'user1' });
      
      const response = await request(app)
        .get('/api/admin/stats');
      
      expect(response.body.statistics.totalOrders).toBe(1);
      expect(response.body.statistics.totalItemsPurchased).toBe(2);
      expect(response.body.statistics.totalPurchaseAmount).toBeGreaterThan(0);
    });

    test('should track discount codes', async () => {
      generateDiscountCode();
      
      const response = await request(app)
        .get('/api/admin/stats');
      
      expect(response.body.statistics.totalDiscountCodes).toBe(1);
      expect(response.body.statistics.availableDiscountCodes).toBe(1);
      expect(response.body.statistics.usedDiscountCodes).toBe(0);
    });

    test('should return configuration', async () => {
      const response = await request(app)
        .get('/api/admin/stats');
      
      expect(response.body.config.nthOrder).toBe(5);
      expect(response.body.config.discountPercentage).toBe(10);
    });
  });

  describe('POST /api/admin/generate-code', () => {
    test('should generate discount code manually', async () => {
      const response = await request(app)
        .post('/api/admin/generate-code');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.discountCode.code).toMatch(/^DISCOUNT-/);
      expect(response.body.discountCode.discountPercentage).toBe(10);
    });
  });

  describe('GET /api/admin/products', () => {
    test('should return all products', async () => {
      const response = await request(app)
        .get('/api/admin/products');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.products.length).toBeGreaterThan(0);
    });
  });
});
