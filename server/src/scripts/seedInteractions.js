import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Interaction, { EVENT_WEIGHTS } from '../models/Interaction.js';
import recommendationService from '../services/recommendation/recommendation.service.js';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gencart';

async function seedInteractions() {
  try {
    await mongoose.connect(MONGO_URI);
    logger.info('Connected to MongoDB for interaction data seeding');

    const products = await Product.find({ status: 'active' }).populate('category').lean();
    if (products.length === 0) {
      logger.error('No products found to generate interactions for. Please run seedProducts first.');
      process.exit(1);
    }

    // Ensure we have customer users
    let customers = await User.find({ role: 'customer' });
    if (customers.length < 15) {
      logger.info('Creating synthetic customer users for interaction clustering...');
      const syntheticNames = [
        'Alex Mercer', 'Devon Vance', 'Elena Rostova', 'Marcus Thorne', 'Sofia Chen',
        'Liam O-Connor', 'Maya Patel', 'Jordan Hayes', 'Claire Dupont', 'Tariq Al-Mansoor',
        'Chloe Bennett', 'Kenji Takahashi', 'Aria Montgomery', 'Zack Taylor', 'Rachel Green',
        'Nathan Drake', 'Lara Croft', 'Geralt Rivia', 'Sam Bridges', 'Bruce Wayne'
      ];

      for (let i = customers.length; i < syntheticNames.length; i++) {
        const name = syntheticNames[i];
        const email = `shopper_${i + 1}@gencart-users.com`;
        const exists = await User.findOne({ email });
        if (!exists) {
          const u = await User.create({
            name,
            email,
            password: 'Customer@GenCart2026',
            role: 'customer',
            status: 'active',
          });
          customers.push(u);
        }
      }
      customers = await User.find({ role: 'customer' });
    }

    logger.info(`Generating realistic interaction sessions across ${customers.length} users and ${products.length} products...`);

    // Group products by category slug for realistic affinity clustering
    const catMap = new Map();
    for (const p of products) {
      const slug = p.category?.slug || 'other';
      if (!catMap.has(slug)) catMap.set(slug, []);
      catMap.get(slug).push(p);
    }

    const availableCategories = Array.from(catMap.keys());
    const interactionsToInsert = [];
    const now = Date.now();
    const FORTY_FIVE_DAYS_MS = 45 * 24 * 60 * 60 * 1000;

    // Define user affinity profiles
    for (let uIdx = 0; uIdx < customers.length; uIdx++) {
      const user = customers[uIdx];
      // Assign 1-2 primary favorite categories to this customer persona
      const primaryCat = availableCategories[uIdx % availableCategories.length];
      const secondaryCat = availableCategories[(uIdx + 3) % availableCategories.length];

      const primaryProducts = catMap.get(primaryCat) || products;
      const secondaryProducts = catMap.get(secondaryCat) || products;

      // Generate 25 - 60 interactions per customer
      const sessionCount = Math.floor(Math.random() * 8) + 5;

      for (let s = 0; s < sessionCount; s++) {
        // Session timestamp within last 45 days
        const sessionTime = new Date(now - Math.random() * FORTY_FIVE_DAYS_MS);

        // 70% probability to shop in favorite categories, 30% exploration
        const pool = Math.random() < 0.7 ? [...primaryProducts, ...secondaryProducts] : products;
        const targetProduct = pool[Math.floor(Math.random() * pool.length)];

        // 1. View event (always occurs first)
        interactionsToInsert.push({
          user: user._id,
          product: targetProduct._id,
          eventType: 'view',
          weight: EVENT_WEIGHTS.view,
          metadata: {
            dwellTimeSeconds: Math.floor(Math.random() * 90) + 15,
            source: 'category_browse',
            priceAtInteraction: targetProduct.finalPrice || targetProduct.price,
          },
          createdAt: sessionTime,
          updatedAt: sessionTime,
        });

        // 2. Click event (65% chance)
        if (Math.random() < 0.65) {
          const clickTime = new Date(sessionTime.getTime() + 15000);
          interactionsToInsert.push({
            user: user._id,
            product: targetProduct._id,
            eventType: 'click',
            weight: EVENT_WEIGHTS.click,
            metadata: { source: 'product_grid' },
            createdAt: clickTime,
            updatedAt: clickTime,
          });
        }

        // 3. Wishlist event (25% chance)
        if (Math.random() < 0.25) {
          const wishTime = new Date(sessionTime.getTime() + 45000);
          interactionsToInsert.push({
            user: user._id,
            product: targetProduct._id,
            eventType: 'wishlist',
            weight: EVENT_WEIGHTS.wishlist,
            metadata: { source: 'wishlist_button' },
            createdAt: wishTime,
            updatedAt: wishTime,
          });
        }

        // 4. Add to Cart event (40% chance)
        if (Math.random() < 0.40) {
          const cartTime = new Date(sessionTime.getTime() + 60000);
          interactionsToInsert.push({
            user: user._id,
            product: targetProduct._id,
            eventType: 'add_to_cart',
            weight: EVENT_WEIGHTS.add_to_cart,
            metadata: { source: 'product_page' },
            createdAt: cartTime,
            updatedAt: cartTime,
          });

          // 5. Purchase event (60% chance if added to cart -> co-purchasing sessions)
          if (Math.random() < 0.60) {
            const purchaseTime = new Date(sessionTime.getTime() + 120000);
            interactionsToInsert.push({
              user: user._id,
              product: targetProduct._id,
              eventType: 'purchase',
              weight: EVENT_WEIGHTS.purchase,
              metadata: { source: 'checkout', orderNumber: `GC-SEED-${Math.floor(1000 + Math.random() * 9000)}` },
              createdAt: purchaseTime,
              updatedAt: purchaseTime,
            });

            // Also co-purchase a related product from same category!
            if (primaryProducts.length > 1 && Math.random() < 0.70) {
              const complementary = primaryProducts.find((p) => p._id.toString() !== targetProduct._id.toString());
              if (complementary) {
                interactionsToInsert.push({
                  user: user._id,
                  product: complementary._id,
                  eventType: 'purchase',
                  weight: EVENT_WEIGHTS.purchase,
                  metadata: { source: 'bundle_checkout' },
                  createdAt: purchaseTime,
                  updatedAt: purchaseTime,
                });
              }
            }
          }
        }
      }
    }

    // Add search interactions
    const techSearchQueries = ['wireless headphones', 'raspberry pi 5', 'mechanical keyboard', '4k monitor', 'smart watch', 'drone 4k', 'nvme ssd'];
    for (const user of customers.slice(0, 10)) {
      const q = techSearchQueries[Math.floor(Math.random() * techSearchQueries.length)];
      interactionsToInsert.push({
        user: user._id,
        eventType: 'search',
        weight: EVENT_WEIGHTS.search,
        metadata: { searchQuery: q },
        createdAt: new Date(now - Math.random() * 7 * 24 * 60 * 60 * 1000),
      });
    }

    // Clean existing seed interactions and bulk insert
    await Interaction.deleteMany({});
    await Interaction.insertMany(interactionsToInsert);
    logger.info(`Successfully seeded ${interactionsToInsert.length} realistic interactions across ${customers.length} users!`);

    // Immediately precompute models on new dataset
    logger.info('Building recommendation models on seeded interaction dataset...');
    await recommendationService.buildModels();
    logger.info('Recommendation matrices trained and cached.');

    await mongoose.disconnect();
    logger.info('Database disconnected.');
    process.exit(0);
  } catch (err) {
    logger.error('Failed to seed interaction data:', err);
    process.exit(1);
  }
}

seedInteractions();
