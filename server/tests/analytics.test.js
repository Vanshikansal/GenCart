import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import config from '../src/config/index.js';
import User from '../src/models/User.js';
import Product from '../src/models/Product.js';

describe('Phase 6: Analytics & Admin Management Suite', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongo.uri);
    }
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  let vendorAccessToken = '';
  let adminAccessToken = '';
  let customerAccessToken = '';
  let adminUserId = '';
  let customerUserId = '';
  let sampleProduct = null;

  beforeAll(async () => {
    // 1. Log in as default vendor
    const vendorLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'vendor@gencart.com',
      password: 'Vendor@GenCart2026',
    });
    vendorAccessToken = vendorLogin.body?.data?.accessToken || '';

    // 2. Log in as default admin
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@gencart.com',
      password: 'Admin@GenCart2026',
    });
    adminAccessToken = adminLogin.body?.data?.accessToken || '';
    adminUserId = adminLogin.body?.data?.user?._id || '';

    // 3. Log in as default customer
    const customerLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'customer@gencart.com',
      password: 'Customer@GenCart2026',
    });
    customerAccessToken = customerLogin.body?.data?.accessToken || '';
    customerUserId = customerLogin.body?.data?.user?._id || '';

    // 4. Sample product
    sampleProduct = await Product.findOne({ status: 'active' }).lean();
  });

  describe('Vendor Analytics API', () => {
    it('GET /api/v1/analytics/vendor should return vendor KPIs, funnel, and timeseries', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/vendor?range=30d&interval=day')
        .set('Authorization', `Bearer ${vendorAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('kpis');
      expect(res.body.data.kpis).toHaveProperty('revenue');
      expect(res.body.data.kpis).toHaveProperty('ordersCount');
      expect(res.body.data.kpis).toHaveProperty('unitsSold');
      expect(res.body.data.kpis).toHaveProperty('conversionRate');
      expect(res.body.data.kpis).toHaveProperty('lowStockCount');
      expect(Array.isArray(res.body.data.salesOverTime)).toBe(true);
      expect(Array.isArray(res.body.data.topProducts)).toBe(true);
      expect(Array.isArray(res.body.data.funnel)).toBe(true);
      expect(res.body.data.funnel.length).toBe(4);
    });

    it('GET /api/v1/analytics/vendor should reject customer access with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/vendor')
        .set('Authorization', `Bearer ${customerAccessToken}`);

      expect(res.status).toBe(403);
    });

    it('GET /api/v1/analytics/vendor/export should return CSV sales report', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/vendor/export?range=30d')
        .set('Authorization', `Bearer ${vendorAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain('text/csv');
      expect(res.text).toContain('Order Number');
      expect(res.text).toContain('SubOrder ID');
      expect(res.text).toContain('Units Sold');
    });
  });

  describe('Admin Platform Analytics API', () => {
    it('GET /api/v1/analytics/admin should return platform GMV, status breakdown, and growth metrics', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/admin?range=30d&interval=day')
        .set('Authorization', `Bearer ${adminAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('kpis');
      expect(res.body.data.kpis).toHaveProperty('platformGMV');
      expect(res.body.data.kpis).toHaveProperty('totalOrders');
      expect(res.body.data.kpis).toHaveProperty('activeUsersCount');
      expect(Array.isArray(res.body.data.ordersByStatus)).toBe(true);
      expect(Array.isArray(res.body.data.gmvOverTime)).toBe(true);
      expect(Array.isArray(res.body.data.topVendors)).toBe(true);
      expect(Array.isArray(res.body.data.topCategories)).toBe(true);
      expect(Array.isArray(res.body.data.userGrowth)).toBe(true);
      expect(res.body.data).toHaveProperty('recentActivity');
    });

    it('GET /api/v1/analytics/admin should reject vendor access with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/admin')
        .set('Authorization', `Bearer ${vendorAccessToken}`);

      expect(res.status).toBe(403);
    });

    it('GET /api/v1/analytics/admin/export should return platform CSV report', async () => {
      const res = await request(app)
        .get('/api/v1/analytics/admin/export')
        .set('Authorization', `Bearer ${adminAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain('text/csv');
      expect(res.text).toContain('Order Number');
      expect(res.text).toContain('Total Amount ($)');
      expect(res.text).toContain('Overall Status');
    });
  });

  describe('Admin Management Endpoints (Users, Vendors, Products, Orders)', () => {
    it('GET /api/v1/admin/users should return paginated list of users', async () => {
      const res = await request(app)
        .get('/api/v1/admin/users?limit=10&page=1')
        .set('Authorization', `Bearer ${adminAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0]).not.toHaveProperty('password');
      expect(res.body.data[0]).not.toHaveProperty('refreshTokens');
    });

    it('PATCH /api/v1/admin/users/:id/status should update user status', async () => {
      const res = await request(app)
        .patch(`/api/v1/admin/users/${customerUserId}/status`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send({ status: 'suspended' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('suspended');

      // Re-activate user
      await request(app)
        .patch(`/api/v1/admin/users/${customerUserId}/status`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send({ status: 'active' });
    });

    it('PATCH /api/v1/admin/users/:id/status should forbid admin self-suspension', async () => {
      const res = await request(app)
        .patch(`/api/v1/admin/users/${adminUserId}/status`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send({ status: 'suspended' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('cannot suspend your own admin account');
    });

    it('GET /api/v1/admin/vendors should return vendors with product counts and total sales', async () => {
      const res = await request(app)
        .get('/api/v1/admin/vendors')
        .set('Authorization', `Bearer ${adminAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      if (res.body.data.length > 0) {
        expect(res.body.data[0]).toHaveProperty('productCount');
        expect(res.body.data[0]).toHaveProperty('totalSales');
      }
    });

    it('GET /api/v1/admin/products should return catalog products across all vendors', async () => {
      const res = await request(app)
        .get('/api/v1/admin/products?limit=10')
        .set('Authorization', `Bearer ${adminAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('PATCH /api/v1/admin/products/:id/status should allow admin to moderate product status', async () => {
      const res = await request(app)
        .patch(`/api/v1/admin/products/${sampleProduct._id}/status`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send({ status: 'active' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('active');
    });

    it('GET /api/v1/admin/orders should return all orders platform-wide', async () => {
      const res = await request(app)
        .get('/api/v1/admin/orders?limit=10')
        .set('Authorization', `Bearer ${adminAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
