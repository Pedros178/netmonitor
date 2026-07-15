import request from 'supertest';
import app from '../src/server.js';

describe('Metrics API', () => {
  test('GET /health returns OK', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OK');
  });

  test('GET /api/metrics/current returns metrics', async () => {
    const res = await request(app).get('/api/metrics/current');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('cpu');
    expect(res.body.data).toHaveProperty('ram');
    expect(res.body.data).toHaveProperty('disk');
  }, 10000);

  test('GET /api/metrics/cpu returns cpu data', async () => {
    const res = await request(app).get('/api/metrics/cpu');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('usage');
    expect(typeof res.body.data.usage).toBe('number');
  }, 10000);

  test('GET /api/metrics/ram returns ram data', async () => {
    const res = await request(app).get('/api/metrics/ram');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('percent');
  }, 10000);

  test('GET /api/devices returns device list', async () => {
    const res = await request(app).get('/api/devices');
    expect(res.status).toBe(200);
    expect(res.body.data.devices).toBeInstanceOf(Array);
  }, 10000);

  test('GET /api/alerts returns alerts', async () => {
    const res = await request(app).get('/api/alerts');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('alerts');
  });

  test('GET /api/stats/summary returns summary', async () => {
    const res = await request(app).get('/api/stats/summary');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('cpu');
    expect(res.body.data).toHaveProperty('ram');
  }, 10000);

  test('Unknown route returns 404', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.status).toBe(404);
  });
});
