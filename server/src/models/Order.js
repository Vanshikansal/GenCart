import mongoose from 'mongoose';

const subOrderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    default: '',
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
});

const subOrderSchema = new mongoose.Schema({
  subOrderId: {
    type: String,
    required: true,
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  vendorProfile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VendorProfile',
  },
  storeName: {
    type: String,
    required: true,
  },
  items: [subOrderItemSchema],
  subTotal: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'placed',
    index: true,
  },
  trackingNumber: {
    type: String,
    default: '',
  },
  statusHistory: [
    {
      status: { type: String, required: true },
      timestamp: { type: Date, default: Date.now },
      note: { type: String, default: '' },
    },
  ],
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: 'United States' },
      label: { type: String, default: 'Home' },
    },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        title: { type: String, required: true },
        image: { type: String, default: '' },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        vendorProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'VendorProfile' },
        subOrderId: { type: String, required: true },
      },
    ],
    subOrders: [subOrderSchema],
    itemsSubtotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    shippingCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    overallStatus: {
      type: String,
      enum: ['placed', 'confirmed', 'partially_shipped', 'shipped', 'delivered', 'cancelled', 'refunded'],
      default: 'placed',
      index: true,
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'upi', 'netbanking', 'wallet', 'cod', 'stripe'],
      default: 'card',
    },
    paymentDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for high performance multi-vendor queries
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ 'subOrders.vendor': 1, createdAt: -1 });
orderSchema.index({ overallStatus: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
export default Order;
