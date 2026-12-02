import mongoose from 'mongoose';

const EVENT_WEIGHTS = {
  view: 1,
  search: 1,
  click: 2,
  wishlist: 3,
  add_to_cart: 4,
  purchase: 5,
};

const interactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      default: null,
    },
    anonymousId: {
      type: String,
      index: true,
      trim: true,
      default: null,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      index: true,
      default: null,
    },
    eventType: {
      type: String,
      enum: ['view', 'click', 'add_to_cart', 'purchase', 'wishlist', 'search'],
      required: [true, 'Interaction eventType is required'],
      index: true,
    },
    weight: {
      type: Number,
      required: true,
      default: function () {
        return EVENT_WEIGHTS[this.eventType] || 1;
      },
    },
    metadata: {
      searchQuery: { type: String, trim: true },
      category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
      dwellTimeSeconds: { type: Number, min: 0 },
      source: { type: String, default: 'direct' },
      priceAtInteraction: { type: Number },
    },
  },
  {
    timestamps: true,
  }
);

// High-speed compound indexes for collaborative filtering, affinity and recency queries
interactionSchema.index({ user: 1, product: 1, eventType: 1 });
interactionSchema.index({ anonymousId: 1, product: 1 });
interactionSchema.index({ product: 1, eventType: 1, createdAt: -1 });
interactionSchema.index({ user: 1, createdAt: -1 });
interactionSchema.index({ eventType: 1, createdAt: -1 });

export const Interaction = mongoose.model('Interaction', interactionSchema);
export default Interaction;
export { EVENT_WEIGHTS };
