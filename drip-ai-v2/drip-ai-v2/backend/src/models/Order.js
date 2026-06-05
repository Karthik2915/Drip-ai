import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String, image: String, price: Number,
  size: String, color: String, quantity: { type: Number, default: 1 },
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  guestEmail: String,
  orderId: { type: String, unique: true },
  items: [orderItemSchema],
  subtotal: Number, shipping: { type: Number, default: 0 }, tax: Number, total: Number,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'confirmed'
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String,
  }],
  address: {
    name: String, phone: String, line1: String, line2: String,
    city: String, state: String, pincode: String, country: { type: String, default: 'India' },
  },
  paymentMethod: String,
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'paid' },
  estimatedDelivery: Date,
  trackingNumber: String,
}, { timestamps: true });

orderSchema.pre('save', function(next) {
  if (!this.orderId) {
    this.orderId = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  if (!this.estimatedDelivery) {
    this.estimatedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  }
  next();
});

export default mongoose.model('Order', orderSchema);
