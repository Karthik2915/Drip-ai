import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import { SEED_PRODUCTS } from './routes/products.js';

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    await Product.deleteMany({});
    console.log('🗑️  Cleared products');
    // Add text index
    await Product.collection.createIndex({ name: 'text', tags: 'text', description: 'text', brand: 'text' });
    const products = await Product.insertMany(SEED_PRODUCTS);
    console.log(`✅ Seeded ${products.length} products`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}
seed();
