const request = require('supertest');
const express = require('express');

describe('Orders API - creation and validation', () => {
  let app;

  beforeEach(() => {
    jest.resetModules();
    app = express();
    app.use(express.json());
    app.use('/api/orders', require('../src/routes/orders'));
  });

  test('POST /api/orders creates order successfully and updates total', async () => {
    const payload = { userId: 1, productId: 1, quantity: 1 };
    const res = await request(app).post('/api/orders').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.quantity).toBe(payload.quantity);
    expect(typeof res.body.data.total).toBe('number');
  });

  test('POST /api/orders with insufficient stock returns 400', async () => {
    const payload = { userId: 1, productId: 2, quantity: 1000 };
    const res = await request(app).post('/api/orders').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/Insufficient stock/);
  });

  test('POST /api/orders with missing fields returns 400', async () => {
    const payload = { userId: 1, productId: 1 };
    const res = await request(app).post('/api/orders').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/UserId, productId, and quantity are required/);
  });
});
