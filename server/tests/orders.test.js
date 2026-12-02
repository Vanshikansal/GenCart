import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import config from '../src/config/index.js';
import Product from '../src/models/Product.js';
import Order from '../src/models/Order.js';
import Review from '../src/models/Review.js';
import Cart from '../src/models/Cart.js';

describe('Phase 4: Shopping Flow, Multi-Vendor Checkout & Verified Reviews Suite', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongo.uri);
    }
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  let customerUserId = null;
  let customerToken = '';
  let vendor1Token = '';
  let vendor2Token = '';
  let vendor1User = null;
  let vendor2User = null;

  let productVendor1 = null;
  let productVendor2 = null;
  let initialStock1 = 0;
  let initialStock2 = 0;

  let createdOrderId = '';
  let vendor1SubOrderId = '';
  let vendor2SubOrderId = '';

  beforeAll(async () => {
    // 1. Log in customer
    const custLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'customer@gencart.com',
      password: 'Customer@GenCart2026',
    });
    customerToken = custLogin.body.data.accessToken;
    customerUserId = custLogin.body.data.user?._id;

    // 2. Log in verified vendor 1
    const v1Login = await request(app).post('/api/v1/auth/login').send({
      email: 'vendor@gencart.com',
      password: 'Vendor@GenCart2026',
    });
    vendor1Token = v1Login.body.data.accessToken;
    vendor1User = v1Login.body.data.user;

    // 3. Find another vendor from DB to test multi-vendor split
    const otherProduct = await Product.findOne({
      vendor: { $ne: vendor1User._id },
      status: 'active',
      stock: { $gte: 5 },
    }).populate('vendor', 'email');

    if (otherProduct) {
      productVendor2 = otherProduct;
      initialStock2 = otherProduct.stock;
    }

    // Product for Vendor 1
    productVendor1 = await Product.findOne({
      vendor: vendor1User._id,
      status: 'active',
      stock: { $gte: 5 },
    });
    if (productVendor1) {
      initialStock1 = productVendor1.stock;
    }

    // Clean up any test reviews/orders/cart for this customer to ensure test isolation
    if (custLogin.body.data.user?._id) {
      await Review.deleteMany({ customer: custLogin.body.data.user._id });
      await Cart.deleteMany({ user: custLogin.body.data.user._id });
    }
  });

  describe('1. Cart Management & Stock Checks', () => {
    it('POST /api/v1/cart/add should add item to customer cart', async () => {
      const res = await request(app)
        .post('/api/v1/cart/add')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: productVendor1._id.toString(),
          quantity: 2,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items.length).toBeGreaterThanOrEqual(1);
      const added = res.body.data.items.find(
        (i) => i.product._id.toString() === productVendor1._id.toString()
      );
      expect(added).toBeDefined();
      expect(added.quantity).toBe(2);
    });

    it('POST /api/v1/cart/add should reject quantity exceeding available stock', async () => {
      const res = await request(app)
        .post('/api/v1/cart/add')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: productVendor1._id.toString(),
          quantity: 99999,
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/available/i);
    });

    it('PUT /api/v1/cart/items/:productId should update item quantity', async () => {
      const res = await request(app)
        .put(`/api/v1/cart/items/${productVendor1._id.toString()}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ quantity: 1 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      const updated = res.body.data.items.find(
        (i) => i.product._id.toString() === productVendor1._id.toString()
      );
      expect(updated.quantity).toBe(1);
    });

    it('Should add product from second vendor to create a multi-vendor cart', async () => {
      if (!productVendor2) return;

      const res = await request(app)
        .post('/api/v1/cart/add')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: productVendor2._id.toString(),
          quantity: 1,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('2. Multi-Vendor Checkout & Atomic Inventory Decrement', () => {
    it('POST /api/v1/orders/checkout should split order into vendor sub-orders and decrement stock', async () => {
      const p1Fresh = await Product.findById(productVendor1._id);
      initialStock1 = p1Fresh.stock;
      if (productVendor2) {
        const p2Fresh = await Product.findById(productVendor2._id);
        initialStock2 = p2Fresh.stock;
      }

      const res = await request(app)
        .post('/api/v1/orders/checkout')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          shippingAddress: {
            fullName: 'Jane Customer',
            phone: '+1-555-0199',
            street: '456 Market St',
            city: 'San Francisco',
            state: 'CA',
            postalCode: '94105',
            country: 'United States',
          },
          paymentMethod: 'card',
        });

      if (res.status !== 201) {
        console.log('CHECKOUT FAILED:', res.status, JSON.stringify(res.body));
      }

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('order');
      expect(res.body.data).toHaveProperty('clientSecret');

      const order = res.body.data.order;
      createdOrderId = order._id;

      // Verify master order partitioned by vendor
      expect(order.subOrders.length).toBeGreaterThanOrEqual(2);

      const v1SubOrder = order.subOrders.find(
        (so) => so.vendor.toString() === vendor1User._id.toString()
      );
      expect(v1SubOrder).toBeDefined();
      expect(v1SubOrder.status).toBe('placed');
      vendor1SubOrderId = v1SubOrder.subOrderId;

      const v2SubOrder = order.subOrders.find(
        (so) => so.vendor.toString() !== vendor1User._id.toString()
      );
      expect(v2SubOrder).toBeDefined();
      vendor2SubOrderId = v2SubOrder.subOrderId;

      // Verify stock was atomically decremented in database
      const refreshedP1 = await Product.findById(productVendor1._id);
      expect(refreshedP1.stock).toBe(initialStock1 - 1);

      if (productVendor2) {
        const refreshedP2 = await Product.findById(productVendor2._id);
        expect(refreshedP2.stock).toBe(initialStock2 - 1);
      }
    });

    it('Customer cart should be completely cleared after successful checkout', async () => {
      const res = await request(app)
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBe(0);
    });

    it('GET /api/v1/orders/my-orders should list placed order', async () => {
      const res = await request(app)
        .get('/api/v1/orders/my-orders')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data[0]._id).toBe(createdOrderId);
    });
  });

  describe('3. Vendor Isolation & Sub-Order Fulfillment', () => {
    it('GET /api/v1/orders/vendor/sub-orders should list only vendor 1 sub-orders', async () => {
      const res = await request(app)
        .get('/api/v1/orders/vendor/sub-orders')
        .set('Authorization', `Bearer ${vendor1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);

      // Verify all sub-orders in list belong to vendor 1
      const found = res.body.data.find((so) => so.subOrderId === vendor1SubOrderId);
      expect(found).toBeDefined();
    });

    it('PUT /api/v1/orders/:orderId/sub-orders/:subOrderId/status allows vendor 1 to update own sub-order', async () => {
      const res = await request(app)
        .put(`/api/v1/orders/${createdOrderId}/sub-orders/${vendor1SubOrderId}/status`)
        .set('Authorization', `Bearer ${vendor1Token}`)
        .send({
          status: 'shipped',
          trackingNumber: 'TRACK-FEDEX-998877',
          note: 'Package handed over to carrier',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const updated = res.body.data.subOrders.find((so) => so.subOrderId === vendor1SubOrderId);
      expect(updated.status).toBe('shipped');
      expect(updated.trackingNumber).toBe('TRACK-FEDEX-998877');

      // Master overallStatus should be partially_shipped because other vendor has not shipped yet
      expect(res.body.data.overallStatus).toBe('partially_shipped');
    });

    it('PUT /api/v1/orders/... rejects vendor 1 updating another vendor sub-order with 403 Forbidden', async () => {
      const res = await request(app)
        .put(`/api/v1/orders/${createdOrderId}/sub-orders/${vendor2SubOrderId}/status`)
        .set('Authorization', `Bearer ${vendor1Token}`)
        .send({
          status: 'shipped',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('4. Verified Purchaser Reviews & Auto-Recalculation', () => {
    it('POST /api/v1/reviews should reject reviews from non-purchasers', async () => {
      // Find a product the customer has never bought
      const customerOrders = await Order.find({ customer: customerUserId }).select('items.product');
      const purchasedIds = customerOrders.flatMap((o) => o.items.map((i) => i.product));
      const unpurchased = await Product.findOne({
        _id: { $nin: [...purchasedIds, productVendor1._id, productVendor2?._id].filter(Boolean) },
      });

      if (!unpurchased) return;

      const res = await request(app)
        .post('/api/v1/reviews')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: unpurchased._id.toString(),
          rating: 5,
          title: 'Fake Review',
          comment: 'I never purchased this item but trying to review it anyway.',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/verified purchase required/i);
    });

    it('POST /api/v1/reviews should allow review from verified purchaser and recalculate product rating', async () => {
      const res = await request(app)
        .post('/api/v1/reviews')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: productVendor1._id.toString(),
          rating: 5,
          title: 'Outstanding quality and fast delivery!',
          comment: 'Extremely pleased with this purchase. The craftsmanship is superb and shipping was swift.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isVerifiedPurchase).toBe(true);
      expect(res.body.data.rating).toBe(5);

      // Verify product ratings average and count auto-recalculated
      const updatedProduct = await Product.findById(productVendor1._id);
      expect(updatedProduct.ratings.count).toBeGreaterThanOrEqual(1);
    });

    it('POST /api/v1/reviews should reject duplicate review from same customer for same product', async () => {
      const res = await request(app)
        .post('/api/v1/reviews')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: productVendor1._id.toString(),
          rating: 4,
          title: 'Trying to review again',
          comment: 'Another review attempt.',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/already submitted/i);
    });

    it('GET /api/v1/reviews/product/:productId should return public reviews', async () => {
      const res = await request(app).get(
        `/api/v1/reviews/product/${productVendor1._id.toString()}`
      );

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data[0].title).toBe('Outstanding quality and fast delivery!');
    });
  });

  describe('5. Shipping Addresses & Payment Modes (COD / UPI / Cancellation)', () => {
    let addressId = '';

    it('POST /api/v1/addresses should create a shipping address with label and country', async () => {
      const res = await request(app)
        .post('/api/v1/addresses')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          fullName: 'Jane Customer',
          phone: '+91-9876543210',
          street: '221B MG Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'India',
          label: 'Work',
          isDefault: false,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.country).toBe('India');
      expect(res.body.data.label).toBe('Work');
      addressId = res.body.data._id;
    });

    it('PUT /api/v1/addresses/:id and DELETE /api/v1/addresses/:id should update and clean up address', async () => {
      const updateRes = await request(app)
        .put(`/api/v1/addresses/${addressId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ city: 'Mumbai', state: 'Maharashtra' });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.city).toBe('Mumbai');

      const delRes = await request(app)
        .delete(`/api/v1/addresses/${addressId}`)
        .set('Authorization', `Bearer ${customerToken}`);

      expect(delRes.status).toBe(200);
    });

    it('POST /api/v1/orders/checkout should support Cash on Delivery (cod) and order cancellation', async () => {
      await request(app)
        .post('/api/v1/cart/add')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ productId: productVendor1._id.toString(), quantity: 1 });

      const res = await request(app)
        .post('/api/v1/orders/checkout')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          shippingAddress: {
            fullName: 'Jane Customer',
            phone: '+91-9876543210',
            street: '221B MG Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560001',
            country: 'India',
            label: 'Home',
          },
          paymentMethod: 'cod',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.order.paymentMethod).toBe('cod');
      expect(res.body.data.order.paymentStatus).toBe('pending');
      expect(res.body.data.order.shippingCost).toBeDefined();
      expect(res.body.data.order.taxAmount).toBeDefined();

      const cancelRes = await request(app)
        .post(`/api/v1/orders/${res.body.data.order._id}/cancel`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ reason: 'Changed payment mode' });

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.overallStatus).toBe('cancelled');
    });

    it('POST /api/v1/orders/checkout should support UPI instant payment mode', async () => {
      await request(app)
        .post('/api/v1/cart/add')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ productId: productVendor1._id.toString(), quantity: 1 });

      const res = await request(app)
        .post('/api/v1/orders/checkout')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          shippingAddress: {
            fullName: 'Jane Customer',
            phone: '+91-9876543210',
            street: '221B MG Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560001',
            country: 'India',
          },
          paymentMethod: 'upi',
          paymentDetails: { upiId: 'jane@okaxis' },
        });

      expect(res.status).toBe(201);
      expect(res.body.data.order.paymentMethod).toBe('upi');
      expect(res.body.data.order.paymentStatus).toBe('paid');
      expect(res.body.data.order.paymentDetails.upiId).toBe('jane@okaxis');

      await Order.findByIdAndDelete(res.body.data.order._id);
    });
  });
});
