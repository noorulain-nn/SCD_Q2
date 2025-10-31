const request = require('supertest');
const express = require('express');

describe('Products API - stock update and validation', () => {
  let app;

  beforeEach(() => {
    jest.resetModules();
    app = express();
    app.use(express.json());
    app.use('/api/products', require('../src/routes/products'));
  });

  test('POST /api/products creates a product successfully', async () => {
    const newProduct = { name: 'TestProduct', price: 10.5, stock: 20 };
    const res = await request(app).post('/api/products').send(newProduct);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.name).toBe(newProduct.name);
    expect(res.body.data.stock).toBe(parseInt(newProduct.stock));
  });

  test('POST /api/products with negative price returns 400', async () => {
    const badProduct = { name: 'Bad', price: -5, stock: 3 };
    const res = await request(app).post('/api/products').send(badProduct);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/Price and stock cannot be negative/);
  });

  test('GET /api/products/low-stock lists low stock products', async () => {
    const res = await request(app).get('/api/products/low-stock');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.count).toBe('number');
    // each returned product should have stock < minStock
    if (res.body.count > 0) {
      res.body.data.forEach(p => {
        expect(p.stock).toBeLessThan(p.minStock);
      });
    }
  });
});
