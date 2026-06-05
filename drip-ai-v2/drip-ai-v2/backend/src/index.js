import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import productRoutes from './routes/products.js';
import authRoutes from './routes/auth.js';
import orderRoutes from './routes/orders.js';
import aiRoutes from './routes/ai.js';
import reviewRoutes from './routes/reviews.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();

// Security
app.use(helmet({ crossOriginResourcePolicy: false, contentSecurityPolicy: false }));
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static('uploads'));

// Rate limiting — stricter on AI endpoints
const defaultLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false });
const aiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { success: false, message: 'Too many AI requests, please try again later.' } });

app.use(defaultLimiter);
app.use('/api/ai', aiLimiter);

// Routes
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'DRIP AI Server Running 🔥', timestamp: new Date(), db: mongoose.connection.readyState === 1 ? 'connected' : 'demo' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✅ MongoDB Connected');
      // Create text indexes for search
      try {
        const Product = (await import('./models/Product.js')).default;
        await Product.collection.createIndex({ name: 'text', tags: 'text', description: 'text', brand: 'text' });
      } catch {}
    } else {
      console.log('⚠️  Running without MongoDB (demo mode with 30+ products)');
    }
  } catch (err) {
    console.log('⚠️  MongoDB not connected - running in demo mode');
  }
  app.listen(PORT, () => console.log(`🚀 DRIP AI Server running on port ${PORT}`));
};

startServer();
