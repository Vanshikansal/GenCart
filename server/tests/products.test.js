import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import config from '../src/config/index.js';
import Category from '../src/models/Category.js';
import Product from '../src/models/Product.js';

describe('Products, Categories & Vendor Management Suite', () => {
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
  let sampleProductSlug = '';
  let sampleProductId = '';
  let sampleCategoryId = '';

  beforeAll(async () => {
    // Log in as default vendor
    const vendorLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'vendor@gencart.com',
      password: 'Vendor@GenCart2026',
    });
    vendorAccessToken = vendorLogin.body.data.accessToken;

    // Log in as default admin
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@gencart.com',
      password: 'Admin@GenCart2026',
    });
    adminAccessToken = adminLogin.body.data.accessToken;

    // Grab a sample category
    const cat = await Category.findOne({ slug: 'computing' });
    if (cat) sampleCategoryId = cat._id.toString();
  });

  it('GET /api/v1/categories should return 8 active categories with product counts', async () => {
    const res = await request(app).get('/api/v1/categories');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(8);
    expect(res.body.data[0]).toHaveProperty('productCount');
  });

  it('GET /api/v1/products should return paginated product list', async () => {
    const res = await request(app).get('/api/v1/products?limit=12&page=1');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeLessThanOrEqual(12);
    expect(res.body).toHaveProperty('meta');
    expect(res.body.meta.total).toBeGreaterThanOrEqual(100);

    sampleProductSlug = res.body.data[0].slug;
    sampleProductId = res.body.data[0]._id;
  });

  it('GET /api/v1/products with category filter should return matching category products', async () => {
    const res = await request(app).get('/api/v1/products?category=audio-sound');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    res.body.data.forEach((p) => {
      expect(p.category.slug).toBe('audio-sound');
    });
  });

  it('GET /api/v1/products/brands should return distinct brand list', async () => {
    const res = await request(app).get('/api/v1/products/brands');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toContain('Apple');
    expect(res.body.data).toContain('Sony');
  });

  it('GET /api/v1/products/detail/:identifier should return single product with populated vendor', async () => {
    const res = await request(app).get(`/api/v1/products/detail/${sampleProductSlug}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.slug).toBe(sampleProductSlug);
    expect(res.body.data).toHaveProperty('vendorProfile');
    expect(res.body.data).toHaveProperty('category');
    expect(res.body.data.finalPrice).toBeDefined();
  });

  it('GET /api/v1/vendors/store/:slug should return vendor storefront with active products', async () => {
    const res = await request(app).get('/api/v1/vendors/store/nexus-tech-store');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('vendor');
    expect(res.body.data).toHaveProperty('products');
    expect(Array.isArray(res.body.data.products)).toBe(true);
  });

  it('POST /api/v1/products allows verified vendor to create a new product', async () => {
    const newProduct = {
      title: 'GenCart AI Neural Core Accelerator USB-C',
      description: 'Plug-and-play USB-C hardware accelerator with 16 TOPS for edge neural networks.',
      price: 149.99,
      discount: 10,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
          isPrimary: true,
        },
      ],
      category: sampleCategoryId,
      tags: ['ai', 'accelerator', 'usb-c'],
      brand: 'GenCart Labs',
      attributes: { Interface: 'USB 3.2 Gen 2', TOPS: '16 TOPS INT8' },
      stock: 50,
      lowStockThreshold: 5,
    };

    const res = await request(app)
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${vendorAccessToken}`)
      .send(newProduct);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe(newProduct.title);
    expect(res.body.data.finalPrice).toBe(134.99); // 149.99 - 10%
  });

  it('PATCH /api/v1/products/:id/stock should update inventory quantity', async () => {
    const res = await request(app)
      .patch(`/api/v1/products/${sampleProductId}/stock`)
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({ stock: 88 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.stock).toBe(88);
  });

  it('GET /api/v1/products/vendor/inventory should return inventory with metrics', async () => {
    const res = await request(app)
      .get('/api/v1/products/vendor/inventory')
      .set('Authorization', `Bearer ${vendorAccessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('products');
    expect(res.body.data).toHaveProperty('metrics');
    expect(res.body.data.metrics).toHaveProperty('totalProducts');
  });

  it('Admin can moderate vendor application (PATCH /api/v1/vendors/:id/moderate)', async () => {
    // Find the pending vendor seeded in script
    const pendingVendor = await request(app)
      .get('/api/v1/vendors?status=pending')
      .set('Authorization', `Bearer ${adminAccessToken}`);

    expect(pendingVendor.status).toBe(200);
    if (pendingVendor.body.data.length > 0) {
      const vendorId = pendingVendor.body.data[0]._id;
      const modRes = await request(app)
        .patch(`/api/v1/vendors/${vendorId}/moderate`)
        .set('Authorization', `Bearer ${adminAccessToken}`)
        .send({ status: 'approved' });

      expect(modRes.status).toBe(200);
      expect(modRes.body.data.status).toBe('approved');
    }
  });
});
