import mongoose from 'mongoose';

function generateSlug(text) {
  return (
    text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[\s\W-]+/g, '-')
      .replace(/^-+|-+$/g, '') +
    '-' +
    Math.random().toString(36).substring(2, 7)
  );
}

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide product title'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide product description'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide product price'],
      min: [0, 'Price must be positive'],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount percentage cannot be negative'],
      max: [100, 'Discount percentage cannot exceed 100'],
    },
    finalPrice: {
      type: Number,
      index: true,
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please provide product category'],
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    brand: {
      type: String,
      required: [true, 'Please provide product brand'],
      trim: true,
      index: true,
    },
    attributes: {
      type: Map,
      of: String,
      default: {},
    },
    stock: {
      type: Number,
      required: [true, 'Please specify inventory stock quantity'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
      index: true,
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 0,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Product must belong to a vendor'],
      index: true,
    },
    vendorProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VendorProfile',
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'draft', 'pending', 'rejected', 'archived'],
      default: 'active',
      index: true,
    },
    ratings: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
        index: true,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Full text search index
productSchema.index({
  title: 'text',
  description: 'text',
  brand: 'text',
  tags: 'text',
});

// Compound indexes for high-speed faceted query filtering and sorting
productSchema.index({ category: 1, status: 1, price: 1 });
productSchema.index({ vendor: 1, status: 1, stock: 1 });
productSchema.index({ status: 1, isFeatured: -1, 'ratings.average': -1 });
productSchema.index({ createdAt: -1 });

// Pre-save calculate finalPrice and slug
productSchema.pre('save', function (next) {
  if (this.isModified('price') || this.isModified('discount') || this.finalPrice === undefined) {
    const discountMultiplier = 1 - (this.discount || 0) / 100;
    this.finalPrice = Math.round(this.price * discountMultiplier * 100) / 100;
  }
  if (this.isModified('title') || !this.slug) {
    this.slug = generateSlug(this.title);
  }
  next();
});

export const Product = mongoose.model('Product', productSchema);
export default Product;
