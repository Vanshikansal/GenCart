import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import config from '../src/config/index.js';

describe('Auth & RBAC End-to-End Suite', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongo.uri);
    }
    await User.deleteMany({ email: /@testauth\.com$/ });
    const VendorProfile = (await import('../src/models/VendorProfile.js')).default;
    await VendorProfile.deleteMany({ storeName: 'Bob Electronics' });
  });

  afterAll(async () => {
    // Clean up test-created test users and vendor profiles
    await User.deleteMany({ email: /@testauth\.com$/ });
    const VendorProfile = (await import('../src/models/VendorProfile.js')).default;
    await VendorProfile.deleteMany({ storeName: 'Bob Electronics' });
    await mongoose.connection.close();
  });

  const testCustomer = {
    name: 'Alice Customer',
    email: 'alice@testauth.com',
    password: 'Password123!',
  };

  const testVendor = {
    name: 'Bob Seller',
    email: 'bob@testauth.com',
    password: 'Password123!',
    storeName: 'Bob Electronics',
    storeDescription: 'Gadgets and accessories',
  };

  let customerAccessToken = '';
  let customerRefreshTokenCookie = '';
  let adminAccessToken = '';

  it('POST /api/v1/auth/register should register a customer with active status', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testCustomer);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testCustomer.email);
    expect(res.body.data.user.role).toBe('customer');
    expect(res.body.data.user.status).toBe('active');
    expect(res.body.data).toHaveProperty('accessToken');

    // Confirm httpOnly refresh token cookie is set
    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies.some((c) => c.includes('refreshToken='))).toBe(true);
  });

  it('POST /api/v1/auth/register should reject duplicate email with 409 Conflict', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testCustomer);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('already exists');
  });

  it('POST /api/v1/auth/register-vendor should register vendor with pending status', async () => {
    const res = await request(app).post('/api/v1/auth/register-vendor').send(testVendor);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('vendor');
    expect(res.body.data.user.status).toBe('pending');
    expect(res.body.data.pendingApproval).toBe(true);
    expect(res.body.data.user.vendorProfile.storeName).toBe(testVendor.storeName);
  });

  it('POST /api/v1/auth/login should authenticate customer and return tokens', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: testCustomer.email,
      password: testCustomer.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');

    customerAccessToken = res.body.data.accessToken;
    const cookies = res.headers['set-cookie'];
    customerRefreshTokenCookie = cookies.find((c) => c.startsWith('refreshToken='));
    expect(customerRefreshTokenCookie).toBeDefined();
  });

  it('POST /api/v1/auth/login should reject incorrect password with 401', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: testCustomer.email,
      password: 'WrongPassword999',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid email or password');
  });

  it('GET /api/v1/auth/me should return authenticated user profile', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${customerAccessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testCustomer.email);
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('GET /api/v1/auth/me should reject missing or invalid token with 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/auth/refresh-token should rotate tokens when valid cookie is present', async () => {
    const res = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Cookie', customerRefreshTokenCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(typeof res.body.data.accessToken).toBe('string');

    // Confirm rotated refresh token cookie was set
    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const newCookie = cookies.find((c) => c.startsWith('refreshToken='));
    expect(newCookie).toBeDefined();

    customerAccessToken = res.body.data.accessToken;
    customerRefreshTokenCookie = newCookie;
  });

  it('RBAC: Customer should be denied access to /api/v1/rbac/admin-only with 403', async () => {
    const res = await request(app)
      .get('/api/v1/rbac/admin-only')
      .set('Authorization', `Bearer ${customerAccessToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Access denied');
  });

  it('RBAC: Admin should be granted access to /api/v1/rbac/admin-only with 200', async () => {
    // Log in as seeded default admin
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@gencart.com',
      password: 'Admin@GenCart2026',
    });

    expect(loginRes.status).toBe(200);
    adminAccessToken = loginRes.body.data.accessToken;

    const rbacRes = await request(app)
      .get('/api/v1/rbac/admin-only')
      .set('Authorization', `Bearer ${adminAccessToken}`);

    expect(rbacRes.status).toBe(200);
    expect(rbacRes.body.success).toBe(true);
    expect(rbacRes.body.data.role).toBe('admin');
  });

  it('POST /api/v1/auth/logout should clear refresh token cookie', async () => {
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${customerAccessToken}`)
      .set('Cookie', customerRefreshTokenCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const cookies = res.headers['set-cookie'];
    // Should clear cookie with expired or empty value
    expect(cookies.some((c) => c.includes('refreshToken=;'))).toBe(true);
  });
});
