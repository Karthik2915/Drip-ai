import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  category: { type: String, enum: ['tops', 'bottoms', 'dresses', 'outerwear', 'footwear', 'accessories', 'ethnic'] },
  gender: { type: String, enum: ['men', 'women', 'unisex'] },
  sizes: [String],
  colors: [{ name: String, hex: String, image: String }],
  images: [String],
  description: String,
  tags: [String],
  rating: { type: Number, default: 4.2 },
  reviews: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  new: { type: Boolean, default: false },
  fitStyle: { type: String, enum: ['slim', 'regular', 'oversized', 'relaxed', 'wide-leg', 'straight'] },
  material: String,
  aiTags: [String],
}, { timestamps: true });

productSchema.index({ name: 'text', tags: 'text', description: 'text', brand: 'text' });

export default mongoose.model('Product', productSchema);
