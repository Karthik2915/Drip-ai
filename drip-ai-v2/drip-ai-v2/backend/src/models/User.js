import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: String,
  bodyProfile: {
    height: Number, weight: Number,
    chest: Number, waist: Number, hips: Number,
    bodyType: String, skinTone: String,
  },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  stylePreferences: [String],
  savedOutfits: [{
    name: String,
    items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    image: String,
    createdAt: { type: Date, default: Date.now }
  }],
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(p) {
  return bcrypt.compare(p, this.password);
};

export default mongoose.model('User', userSchema);
