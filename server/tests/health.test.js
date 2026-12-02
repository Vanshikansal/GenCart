import request from 'supertest';
import app from '../src/app.js';

describe('Server Foundation & Health API', () => {
  it('GET /api/v1/health should return standardized health response', async () => {
    const res = await request(app).get('/api/v1/health');

    // Should return either 200 (connected) or 503 (database disconnected in test mode)
    expect([200, 503]).toContain(res.status);
    expect(res.body).toHaveProperty('success');
    expect(res.body).toHaveProperty('statusCode');
    expect(res.body).toHaveProperty('message');
    expect(res.body).toHaveProperty('data');
    expect(res.body.data).toHaveProperty('status');
    expect(res.body.data).toHaveProperty('service', 'GenCart API Server');
    expect(res.body.data).toHaveProperty('uptime');
    expect(res.body.data).toHaveProperty('database');
    expect(res.body.data).toHaveProperty('system');
  });

  it('GET /health top-level alias should also return health response', async () => {
    const res = await request(app).get('/health');
    expect([200, 503]).toContain(res.status);
    expect(res.body.data.service).toBe('GenCart API Server');
  });

  it('GET /api/v1/unknown-route should return standardized 404 ApiError', async () => {
    const res = await request(app).get('/api/v1/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.statusCode).toBe(404);
    expect(res.body.message).toContain('Route not found');
  });

  it('POST with invalid JSON should trigger error middleware returning 400', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"bad_json":');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Malformed JSON');
  });
});
