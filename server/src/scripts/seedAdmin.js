import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import config from '../config/index.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';

export async function seedDefaultUsers() {
  // 1. Seed Admin
  const existingAdmin = await User.findOne({ email: 'admin@gencart.com' });
  if (!existingAdmin) {
    await User.create({
      name: 'GenCart Platform Admin',
      email: 'admin@gencart.com',
      password: 'Admin@GenCart2026',
      role: 'admin',
      status: 'active',
    });
    logger.info('Created default Admin user: admin@gencart.com (Password: Admin@GenCart2026)');
  } else {
    logger.info('Default Admin user already exists: admin@gencart.com');
  }

  // 2. Seed an Approved Vendor
  const existingVendor = await User.findOne({ email: 'vendor@gencart.com' });
  if (!existingVendor) {
    await User.create({
      name: 'Nexus Tech Store',
      email: 'vendor@gencart.com',
      password: 'Vendor@GenCart2026',
      role: 'vendor',
      status: 'active',
      vendorProfile: {
        storeName: 'Nexus Tech Flagship Store',
        storeDescription: 'Premier electronics and curated AI accessories.',
        approvedAt: new Date(),
      },
    });
    logger.info('Created verified Vendor user: vendor@gencart.com (Password: Vendor@GenCart2026)');
  } else {
    logger.info('Default Vendor user already exists: vendor@gencart.com');
  }

  // 3. Seed a Customer
  const existingCustomer = await User.findOne({ email: 'customer@gencart.com' });
  if (!existingCustomer) {
    await User.create({
      name: 'Sarah Connor',
      email: 'customer@gencart.com',
      password: 'Customer@GenCart2026',
      role: 'customer',
      status: 'active',
    });
    logger.info('Created default Customer user: customer@gencart.com (Password: Customer@GenCart2026)');
  } else {
    logger.info('Default Customer user already exists: customer@gencart.com');
  }
}

async function seedUsers() {
  try {
    logger.info(`Connecting to MongoDB for seeding: ${config.mongo.uri}`);
    await mongoose.connect(config.mongo.uri, { dbName: 'gencart' });
    await seedDefaultUsers();
    logger.info('Database seeding completed successfully.');
  } catch (error) {
    logger.error('Failed to seed users:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seedUsers();
}
