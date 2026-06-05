import express from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalProducts, totalOrders, totalUsers, orders] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(100),
    ]);
    const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
    const recentOrders = orders.slice(0, 10);
    const statusBreakdown = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});
    res.json({ success: true, stats: { totalProducts, totalOrders, totalUsers, revenue, statusBreakdown, recentOrders } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
