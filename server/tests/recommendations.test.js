import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import config from '../src/config/index.js';
import Product from '../src/models/Product.js';
import recommendationService from '../src/services/recommendation/recommendation.service.js';

describe('Recommendations Engine Suite', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongo.uri);
    }
    // Ensure models are trained
    await recommendationService.buildModels();
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  let customerAccessToken = '';
  let adminAccessToken = '';
  let sampleProduct = null;
  const testAnonymousId = 'anon-test-' + Date.now();

  beforeAll(async () => {
    // Log in as customer
    const customerLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'customer@gencart.com',
      password: 'Customer@GenCart2026',
    });
    customerAccessToken = customerLogin.body?.data?.accessToken || '';

    // Log in as admin
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@gencart.com',
      password: 'Admin@GenCart2026',
    });
    adminAccessToken = adminLogin.body?.data?.accessToken || '';

    // Grab a sample product
    sampleProduct = await Product.findOne({ status: 'active', stock: { $gt: 0 } }).lean();
  });

  describe('Event Tracking (POST /api/v1/recommendations/track)', () => {
    it('should track a product view anonymously with an anonymousId', async () => {
      const res = await request(app)
        .post('/api/v1/recommendations/track')
        .send({
          eventType: 'view',
          productId: sampleProduct._id.toString(),
          anonymousId: testAnonymousId,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('eventType', 'view');
      expect(res.body.data).toHaveProperty('weight', 1);
    });

    it('should track an add_to_cart event for an authenticated user with weight 4', async () => {
      const res = await request(app)
        .post('/api/v1/recommendations/track')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          eventType: 'add_to_cart',
          productId: sampleProduct._id.toString(),
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('eventType', 'add_to_cart');
      expect(res.body.data).toHaveProperty('weight', 4);
    });

    it('should reject invalid event types with validation error', async () => {
      const res = await request(app)
        .post('/api/v1/recommendations/track')
        .send({
          eventType: 'invalid_event_type',
          productId: sampleProduct._id.toString(),
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Trending Recommendations (GET /api/v1/recommendations/trending)', () => {
    it('should return a list of trending products with limit parameter', async () => {
      const res = await request(app).get('/api/v1/recommendations/trending?limit=6');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data.length).toBeLessThanOrEqual(6);
      expect(res.body.data[0]).toHaveProperty('title');
      expect(res.body.data[0]).toHaveProperty('price');
    });
  });

  describe('Content-Based Similar Products (GET /api/v1/recommendations/similar/:productId)', () => {
    it('should return similar products with similarity score and explanation', async () => {
      const res = await request(app).get(
        `/api/v1/recommendations/similar/${sampleProduct._id}?limit=4`
      );

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      if (res.body.data.length > 0) {
        expect(res.body.data[0]).toHaveProperty('similarityScore');
        expect(res.body.data[0]).toHaveProperty('why');
        expect(res.body.data[0]._id.toString()).not.toBe(sampleProduct._id.toString());
      }
    });

    it('should return 404 if product does not exist', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/api/v1/recommendations/similar/${fakeId}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Collaborative Filtering / Also-Bought (GET /api/v1/recommendations/also-bought/:productId)', () => {
    it('should return co-purchased or co-interacted items', async () => {
      const res = await request(app).get(
        `/api/v1/recommendations/also-bought/${sampleProduct._id}?limit=4`
      );

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('Personalized Recommendations (GET /api/v1/recommendations/for-you)', () => {
    it('should return personalized recommendations for authenticated customer', async () => {
      const res = await request(app)
        .get('/api/v1/recommendations/for-you?limit=8')
        .set('Authorization', `Bearer ${customerAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0]).toHaveProperty('why');
    });

    it('should return cold-start trending recommendations for unauthenticated guest', async () => {
      const res = await request(app).get('/api/v1/recommendations/for-you?limit=8');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('Manual Rebuild (POST /api/v1/recommendations/rebuild)', () => {
    it('should reject unauthenticated request with 401', async () => {
      const res = await request(app).post('/api/v1/recommendations/rebuild');
      expect(res.status).toBe(401);
    });

    it('should reject customer request with 403', async () => {
      const res = await request(app)
        .post('/api/v1/recommendations/rebuild')
        .set('Authorization', `Bearer ${customerAccessToken}`);

      expect(res.status).toBe(403);
    });

    it('should allow admin to rebuild recommendation models', async () => {
      const res = await request(app)
        .post('/api/v1/recommendations/rebuild')
        .set('Authorization', `Bearer ${adminAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('productsCount');
      expect(res.body.data).toHaveProperty('durationMs');
    });
  });
});
