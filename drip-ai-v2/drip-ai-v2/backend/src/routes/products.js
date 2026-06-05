import express from 'express';
import Product from '../models/Product.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import mongoose from 'mongoose';

const router = express.Router();

// ─── Extended seed catalog ────────────────────────────────────────────────────
export const SEED_PRODUCTS = [
  // TOPS
  { name: 'Street Vibes Oversized Tee', brand: 'DRIP', price: 1299, originalPrice: 1999, category: 'tops', gender: 'unisex', sizes: ['XS','S','M','L','XL','XXL'], colors: [{ name: 'Black', hex: '#1a1a1a' },{ name: 'White', hex: '#f5f5f5' },{ name: 'Cream', hex: '#f0e6d0' }], images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600'], description: 'Premium oversized streetwear tee with raw hem finish. 100% organic cotton. Dropped shoulders for that effortless drape.', tags: ['streetwear','casual','oversized'], rating: 4.7, reviews: 234, fitStyle: 'oversized', material: 'Organic Cotton', new: true, featured: true, inStock: true, aiTags: ['casual','streetwear','summer','layering'] },
  { name: 'Acid Wash Graphic Tee', brand: 'DRIP', price: 999, originalPrice: 1499, category: 'tops', gender: 'unisex', sizes: ['S','M','L','XL'], colors: [{ name: 'Acid Blue', hex: '#4a7fa5' },{ name: 'Acid Black', hex: '#3a3a3a' }], images: ['https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600'], description: 'Vintage acid-washed tee with faded graphic print. Lived-in feel from day one.', tags: ['graphic','vintage','acid-wash'], rating: 4.4, reviews: 98, fitStyle: 'regular', material: 'Cotton', new: true, inStock: true, aiTags: ['vintage','casual','streetwear','graphic'] },
  { name: 'Ribbed Tank Top', brand: 'DRIP', price: 699, originalPrice: 999, category: 'tops', gender: 'unisex', sizes: ['XS','S','M','L','XL'], colors: [{ name: 'White', hex: '#f5f5f5' },{ name: 'Black', hex: '#1a1a1a' },{ name: 'Sage', hex: '#8fad91' },{ name: 'Terracotta', hex: '#c4613a' }], images: ['https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600'], description: 'Stretchy ribbed cotton tank. Perfect as a base layer or standalone summer top.', tags: ['tank','ribbed','minimal','summer'], rating: 4.6, reviews: 312, fitStyle: 'slim', material: 'Ribbed Cotton', featured: true, inStock: true, aiTags: ['minimal','summer','layering','casual'] },
  { name: 'Minimal Linen Shirt', brand: 'DRIP', price: 1799, originalPrice: 2299, category: 'tops', gender: 'men', sizes: ['S','M','L','XL'], colors: [{ name: 'Sand', hex: '#c4a882' },{ name: 'White', hex: '#f5f5f5' },{ name: 'Navy', hex: '#1a2a4a' }], images: ['https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600'], description: 'Breathable linen shirt for warm weather. Relaxed fit with camp collar. Looks sharp open over a tee.', tags: ['linen','minimal','summer','shirt'], rating: 4.6, reviews: 156, fitStyle: 'relaxed', material: 'Linen', inStock: true, aiTags: ['minimal','summer','casual','smart-casual'] },
  { name: 'Neon Soul Hoodie', brand: 'Soul Co.', price: 2999, originalPrice: 3999, category: 'tops', gender: 'unisex', sizes: ['S','M','L','XL','XXL'], colors: [{ name: 'Electric Blue', hex: '#0066ff' },{ name: 'Neon Green', hex: '#00ff88' }], images: ['https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600'], description: 'Bold neon hoodie for the fearless. Heavy 450gsm fleece with kangaroo pocket.', tags: ['hoodie','neon','bold'], rating: 4.8, reviews: 312, fitStyle: 'oversized', material: 'Fleece', new: true, featured: true, inStock: true, aiTags: ['bold','statement','winter','casual'] },
  { name: 'Polo Collar Knit', brand: 'DRIP', price: 1599, originalPrice: 2199, category: 'tops', gender: 'men', sizes: ['S','M','L','XL','XXL'], colors: [{ name: 'Caramel', hex: '#c49a3a' },{ name: 'Forest Green', hex: '#2d5a27' },{ name: 'Burgundy', hex: '#7a1a2a' }], images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600'], description: 'Fine-gauge knit polo with ribbed collar. Smart-casual from office to weekend.', tags: ['polo','knit','smart-casual'], rating: 4.5, reviews: 87, fitStyle: 'regular', material: 'Cotton Knit', inStock: true, aiTags: ['smart-casual','preppy','versatile'] },
  { name: 'Sheer Button-Down Shirt', brand: 'Soul Co.', price: 1899, originalPrice: 2499, category: 'tops', gender: 'women', sizes: ['XS','S','M','L'], colors: [{ name: 'Ivory', hex: '#fffff0' },{ name: 'Blush', hex: '#f4c2c2' }], images: ['https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=600'], description: 'Flowy sheer shirt with pearl buttons. Style open as a layer or tucked in.', tags: ['sheer','feminine','layering','shirt'], rating: 4.7, reviews: 143, fitStyle: 'relaxed', material: 'Chiffon', new: true, inStock: true, aiTags: ['feminine','elegant','layering','smart-casual'] },
  { name: 'Zip-Up Sweatshirt', brand: 'DRIP', price: 2199, originalPrice: 2999, category: 'tops', gender: 'unisex', sizes: ['S','M','L','XL','XXL'], colors: [{ name: 'Charcoal', hex: '#36454f' },{ name: 'Oatmeal', hex: '#d4c5b0' }], images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600'], description: 'Heavy-duty zip-up sweatshirt in brushed fleece. The perfect throw-on-and-go layer.', tags: ['sweatshirt','zip-up','casual','cozy'], rating: 4.6, reviews: 201, fitStyle: 'regular', material: 'Brushed Fleece', inStock: true, aiTags: ['casual','cozy','layering','winter'] },
  // BOTTOMS
  { name: 'Urban Cargo Pants', brand: 'DRIP', price: 2499, originalPrice: 3499, category: 'bottoms', gender: 'unisex', sizes: ['28','30','32','34','36'], colors: [{ name: 'Olive', hex: '#6b7c4a' },{ name: 'Black', hex: '#1a1a1a' },{ name: 'Beige', hex: '#c4a882' }], images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600'], description: 'Multi-pocket cargo pants with adjustable waistband. Perfect for urban adventures.', tags: ['cargo','streetwear','utility'], rating: 4.5, reviews: 187, fitStyle: 'relaxed', material: 'Cotton Twill', featured: true, inStock: true, aiTags: ['cargo','utility','streetwear','versatile'] },
  { name: 'Slim Chino Trousers', brand: 'DRIP', price: 1999, originalPrice: 2699, category: 'bottoms', gender: 'men', sizes: ['28','30','32','34','36'], colors: [{ name: 'Navy', hex: '#1a2a4a' },{ name: 'Khaki', hex: '#c3b091' },{ name: 'Charcoal', hex: '#36454f' }], images: ['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600'], description: 'Slim-cut chino in stretch cotton. Office-ready but casual enough for the weekend.', tags: ['chino','slim','smart-casual'], rating: 4.5, reviews: 223, fitStyle: 'slim', material: 'Stretch Cotton', featured: true, inStock: true, aiTags: ['smart-casual','minimal','versatile','office'] },
  { name: 'Wide-Leg Linen Pants', brand: 'Soul Co.', price: 2199, originalPrice: 2999, category: 'bottoms', gender: 'women', sizes: ['XS','S','M','L','XL'], colors: [{ name: 'Ecru', hex: '#f5f0e8' },{ name: 'Terracotta', hex: '#c4613a' },{ name: 'Sage', hex: '#8fad91' }], images: ['https://images.unsplash.com/photo-1594938298603-c8148c4b5bd4?w=600'], description: 'Breezy wide-leg linen trousers. High waisted for the most flattering silhouette.', tags: ['wide-leg','linen','summer','boho'], rating: 4.7, reviews: 178, fitStyle: 'relaxed', material: 'Linen', new: true, inStock: true, aiTags: ['boho','summer','feminine','casual'] },
  { name: 'Biker Shorts', brand: 'DRIP', price: 899, originalPrice: 1299, category: 'bottoms', gender: 'women', sizes: ['XS','S','M','L','XL'], colors: [{ name: 'Black', hex: '#1a1a1a' },{ name: 'Olive', hex: '#6b7c4a' },{ name: 'Brown', hex: '#6b4226' }], images: ['https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600'], description: 'High-waist compression biker shorts. Wear to the gym or style up with a blazer.', tags: ['biker','shorts','activewear'], rating: 4.8, reviews: 456, fitStyle: 'slim', material: 'Spandex Blend', featured: true, inStock: true, aiTags: ['activewear','sporty','casual','streetwear'] },
  { name: 'Straight-Leg Denim Jeans', brand: 'DRIP', price: 2799, originalPrice: 3699, category: 'bottoms', gender: 'unisex', sizes: ['26','28','30','32','34','36'], colors: [{ name: 'Indigo', hex: '#2c3e6b' },{ name: 'Light Wash', hex: '#a8c0d6' },{ name: 'Black Denim', hex: '#1a1a2e' }], images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600'], description: '100% cotton straight-leg jeans with a clean silhouette. A forever staple.', tags: ['denim','jeans','classic'], rating: 4.6, reviews: 389, fitStyle: 'regular', material: 'Denim', featured: true, inStock: true, aiTags: ['classic','casual','versatile','year-round'] },
  { name: 'Pleated Mini Skirt', brand: 'Soul Co.', price: 1399, originalPrice: 1899, category: 'bottoms', gender: 'women', sizes: ['XS','S','M','L'], colors: [{ name: 'Plaid Multi', hex: '#8b7355' },{ name: 'Black', hex: '#1a1a1a' },{ name: 'Cream', hex: '#f0e6d0' }], images: ['https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600'], description: 'Pleated mini skirt with a preppy twist. Pairs perfectly with chunky boots or trainers.', tags: ['mini','skirt','preppy','feminine'], rating: 4.5, reviews: 167, fitStyle: 'regular', material: 'Polyester', new: true, inStock: true, aiTags: ['feminine','preppy','trendy','casual'] },
  // OUTERWEAR
  { name: 'Vintage Wash Denim Jacket', brand: 'Soul Co.', price: 3999, originalPrice: 5499, category: 'outerwear', gender: 'unisex', sizes: ['XS','S','M','L','XL','XXL'], colors: [{ name: 'Light Wash', hex: '#a8c0d6' },{ name: 'Dark Indigo', hex: '#2c3e6b' }], images: ['https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600'], description: 'Vintage-inspired denim jacket with distressed details. A forever wardrobe staple.', tags: ['denim','vintage','jacket'], rating: 4.9, reviews: 445, fitStyle: 'regular', material: 'Denim', featured: true, inStock: true, aiTags: ['classic','denim','layering','versatile','year-round'] },
  { name: 'Y2K Crop Jacket', brand: 'Soul Co.', price: 3499, originalPrice: 4499, category: 'outerwear', gender: 'women', sizes: ['XS','S','M','L'], colors: [{ name: 'Baby Pink', hex: '#ffb3d1' },{ name: 'Chrome Silver', hex: '#c0c0c0' }], images: ['https://images.unsplash.com/photo-1548624149-f9b9e42df84f?w=600'], description: 'Retro Y2K cropped jacket with metallic sheen. Make a statement.', tags: ['y2k','crop','trendy'], rating: 4.6, reviews: 198, fitStyle: 'slim', material: 'Polyester', new: true, inStock: true, aiTags: ['trendy','y2k','statement','evening','bold'] },
  { name: 'Oversized Bomber Jacket', brand: 'DRIP', price: 4499, originalPrice: 5999, category: 'outerwear', gender: 'unisex', sizes: ['S','M','L','XL','XXL'], colors: [{ name: 'Sage Green', hex: '#8fad91' },{ name: 'Black', hex: '#1a1a1a' },{ name: 'Cream', hex: '#f0e6d0' }], images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600'], description: 'Heavyweight satin bomber with embroidered patch back. Boxy fit for maximum drip.', tags: ['bomber','streetwear','outerwear'], rating: 4.7, reviews: 267, fitStyle: 'oversized', material: 'Satin', featured: true, inStock: true, aiTags: ['streetwear','bold','casual','layering'] },
  { name: 'Quilted Puffer Jacket', brand: 'Soul Co.', price: 5499, originalPrice: 7499, category: 'outerwear', gender: 'unisex', sizes: ['XS','S','M','L','XL','XXL'], colors: [{ name: 'Cobalt Blue', hex: '#0047ab' },{ name: 'Burnt Orange', hex: '#cc5500' },{ name: 'Black', hex: '#1a1a1a' }], images: ['https://images.unsplash.com/photo-1544441893-675973e31985?w=600'], description: 'Lightweight quilted puffer with recycled fill. Packs into its own pocket.', tags: ['puffer','winter','quilted'], rating: 4.8, reviews: 334, fitStyle: 'regular', material: 'Recycled Polyester', new: true, inStock: true, aiTags: ['winter','cozy','casual','bold'] },
  { name: 'Shacket – Flannel', brand: 'DRIP', price: 2999, originalPrice: 3999, category: 'outerwear', gender: 'unisex', sizes: ['S','M','L','XL','XXL'], colors: [{ name: 'Red Plaid', hex: '#a03030' },{ name: 'Navy Plaid', hex: '#1a3050' }], images: ['https://images.unsplash.com/photo-1585916420730-ec7f8cedb0f7?w=600'], description: 'Flannel shirt-jacket hybrid. Wear open over a tee or buttoned as a top layer.', tags: ['flannel','shacket','plaid','autumn'], rating: 4.6, reviews: 189, fitStyle: 'relaxed', material: 'Flannel', inStock: true, aiTags: ['casual','autumn','layering','versatile'] },
  // DRESSES
  { name: 'Floral Wrap Dress', brand: 'DRIP', price: 2199, originalPrice: 2999, category: 'dresses', gender: 'women', sizes: ['XS','S','M','L','XL'], colors: [{ name: 'Floral Multi', hex: '#ff6b9d' }], images: ['https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=600'], description: 'Flowy wrap dress with vibrant floral print. Perfect for day to night.', tags: ['floral','dress','feminine'], rating: 4.7, reviews: 289, fitStyle: 'regular', material: 'Viscose', new: true, inStock: true, aiTags: ['feminine','floral','summer','versatile','elegant'] },
  { name: 'Slip Midi Dress', brand: 'Soul Co.', price: 2499, originalPrice: 3299, category: 'dresses', gender: 'women', sizes: ['XS','S','M','L'], colors: [{ name: 'Champagne', hex: '#f7e7ce' },{ name: 'Forest Green', hex: '#2d5a27' },{ name: 'Midnight Blue', hex: '#191970' }], images: ['https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=600'], description: 'Satin slip midi dress with adjustable straps. Layer with a turtleneck or wear solo.', tags: ['slip','satin','midi','elegant'], rating: 4.8, reviews: 213, fitStyle: 'regular', material: 'Satin', featured: true, inStock: true, aiTags: ['elegant','evening','feminine','versatile'] },
  { name: 'Knit Mini Dress', brand: 'DRIP', price: 1899, originalPrice: 2499, category: 'dresses', gender: 'women', sizes: ['XS','S','M','L'], colors: [{ name: 'Caramel', hex: '#c49a3a' },{ name: 'Cream', hex: '#f0e6d0' },{ name: 'Brown', hex: '#6b4226' }], images: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600'], description: 'Form-fitting ribbed knit mini with long sleeves. Autumn essential.', tags: ['knit','mini','cozy','autumn'], rating: 4.6, reviews: 167, fitStyle: 'slim', material: 'Knit', new: true, inStock: true, aiTags: ['cozy','autumn','feminine','casual'] },
  { name: 'Sundress – Smocked', brand: 'Soul Co.', price: 1699, originalPrice: 2199, category: 'dresses', gender: 'women', sizes: ['XS','S','M','L','XL'], colors: [{ name: 'Dusty Rose', hex: '#dcae96' },{ name: 'Sky Blue', hex: '#87ceeb' }], images: ['https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600'], description: 'Smocked bodice sundress with tiered skirt. Effortless summer energy.', tags: ['sundress','smocked','summer','boho'], rating: 4.7, reviews: 234, fitStyle: 'relaxed', material: 'Cotton', inStock: true, aiTags: ['boho','summer','feminine','casual'] },
  // FOOTWEAR
  { name: 'Tech Runner Sneakers', brand: 'DRIP', price: 4999, originalPrice: 6499, category: 'footwear', gender: 'unisex', sizes: ['6','7','8','9','10','11','12'], colors: [{ name: 'Triple Black', hex: '#1a1a1a' },{ name: 'Cloud White', hex: '#f0f0f0' }], images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'], description: 'Futuristic mesh runners with responsive cushioning. Wear with anything.', tags: ['sneakers','runner','tech'], rating: 4.8, reviews: 523, fitStyle: 'regular', material: 'Mesh/EVA', featured: true, inStock: true, aiTags: ['sporty','casual','streetwear','versatile'] },
  { name: 'Platform Chelsea Boots', brand: 'Soul Co.', price: 5999, originalPrice: 7999, category: 'footwear', gender: 'unisex', sizes: ['5','6','7','8','9','10'], colors: [{ name: 'Black', hex: '#1a1a1a' },{ name: 'Cognac', hex: '#9b4a23' }], images: ['https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600'], description: 'Chunky platform Chelsea boots. Adds 5cm of height and 500% of attitude.', tags: ['boots','platform','chelsea','edgy'], rating: 4.9, reviews: 412, fitStyle: 'regular', material: 'Vegan Leather', featured: true, inStock: true, aiTags: ['edgy','bold','versatile','year-round'] },
  { name: 'Canvas Slip-Ons', brand: 'DRIP', price: 1999, originalPrice: 2699, category: 'footwear', gender: 'unisex', sizes: ['5','6','7','8','9','10','11'], colors: [{ name: 'Cream', hex: '#f0e6d0' },{ name: 'Black', hex: '#1a1a1a' },{ name: 'Navy', hex: '#1a2a4a' }], images: ['https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600'], description: 'Classic canvas slip-ons with memory foam insole. Easy weekend footwear.', tags: ['slip-on','canvas','casual','classic'], rating: 4.5, reviews: 267, fitStyle: 'regular', material: 'Canvas', inStock: true, aiTags: ['casual','minimal','summer','versatile'] },
  { name: 'Strappy Heeled Sandals', brand: 'Soul Co.', price: 3499, originalPrice: 4499, category: 'footwear', gender: 'women', sizes: ['4','5','6','7','8','9'], colors: [{ name: 'Nude', hex: '#d4a882' },{ name: 'Black', hex: '#1a1a1a' },{ name: 'Gold', hex: '#ffd700' }], images: ['https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600'], description: 'Strappy block-heel sandals with adjustable ankle strap. Elegant and walkable.', tags: ['sandals','heels','elegant','summer'], rating: 4.6, reviews: 189, fitStyle: 'regular', material: 'Vegan Leather', inStock: true, aiTags: ['elegant','feminine','evening','summer'] },
  // ACCESSORIES
  { name: 'Canvas Tote Bag', brand: 'DRIP', price: 899, originalPrice: 1299, category: 'accessories', gender: 'unisex', sizes: ['One Size'], colors: [{ name: 'Natural', hex: '#d4c5b0' },{ name: 'Black', hex: '#1a1a1a' }], images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600'], description: 'Heavyweight canvas tote with interior zip pocket. Fits a laptop + your whole life.', tags: ['tote','bag','canvas','minimal'], rating: 4.7, reviews: 534, fitStyle: 'regular', material: 'Canvas', new: true, featured: true, inStock: true, aiTags: ['minimal','casual','versatile','everyday'] },
  { name: 'Bucket Hat', brand: 'Soul Co.', price: 799, originalPrice: 1099, category: 'accessories', gender: 'unisex', sizes: ['S/M','L/XL'], colors: [{ name: 'Tan', hex: '#c4a882' },{ name: 'Black', hex: '#1a1a1a' },{ name: 'Neon Yellow', hex: '#ffff00' }], images: ['https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=600'], description: 'Classic bucket hat in washed cotton. Sun protection never looked so good.', tags: ['hat','bucket','streetwear','summer'], rating: 4.5, reviews: 298, fitStyle: 'regular', material: 'Washed Cotton', new: true, inStock: true, aiTags: ['streetwear','summer','casual','bold'] },
  { name: 'Chunky Chain Necklace', brand: 'Soul Co.', price: 599, originalPrice: 899, category: 'accessories', gender: 'unisex', sizes: ['One Size'], colors: [{ name: 'Gold', hex: '#ffd700' },{ name: 'Silver', hex: '#c0c0c0' }], images: ['https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600'], description: 'Statement chunky chain necklace. Instant outfit upgrade.', tags: ['necklace','chain','jewelry','statement'], rating: 4.8, reviews: 423, fitStyle: 'regular', material: 'Brass', featured: true, inStock: true, aiTags: ['statement','bold','streetwear','versatile'] },
  { name: 'Crossbody Bag – Mini', brand: 'DRIP', price: 1999, originalPrice: 2799, category: 'accessories', gender: 'women', sizes: ['One Size'], colors: [{ name: 'Black', hex: '#1a1a1a' },{ name: 'Cognac', hex: '#9b4a23' },{ name: 'Cream', hex: '#f0e6d0' }], images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600'], description: 'Compact crossbody with gold hardware and long strap. Holds your essentials in style.', tags: ['crossbody','bag','mini','chic'], rating: 4.7, reviews: 312, fitStyle: 'regular', material: 'Vegan Leather', new: true, inStock: true, aiTags: ['feminine','elegant','versatile','casual'] },
];

// ─── Fallback to seed data if no DB ──────────────────────────────────────────
const isMongoConnected = () => mongoose.connection.readyState === 1;

// GET /api/products
router.get('/', async (req, res) => {
  const { category, gender, brand, search, featured, newArrivals, page = 1, limit = 20, sort } = req.query;
  try {
    if (isMongoConnected()) {
      const filter = { inStock: true };
      if (category) filter.category = category;
      if (gender) filter.$or = [{ gender }, { gender: 'unisex' }];
      if (brand) filter.brand = brand;
      if (featured === 'true') filter.featured = true;
      if (newArrivals === 'true') filter.new = true;
      if (search) filter.$text = { $search: search };
      const sortMap = { price_asc: { price: 1 }, price_desc: { price: -1 }, rating: { rating: -1 }, newest: { createdAt: -1 } };
      const sortQuery = sortMap[sort] || { featured: -1, createdAt: -1 };
      const skip = (page - 1) * limit;
      const [products, total] = await Promise.all([
        Product.find(filter).sort(sortQuery).skip(skip).limit(Number(limit)),
        Product.countDocuments(filter),
      ]);
      return res.json({ success: true, products, total, page: Number(page), pages: Math.ceil(total / limit) });
    }
    // Fallback
    let filtered = [...SEED_PRODUCTS];
    if (category) filtered = filtered.filter(p => p.category === category);
    if (gender) filtered = filtered.filter(p => p.gender === gender || p.gender === 'unisex');
    if (brand) filtered = filtered.filter(p => p.brand === brand);
    if (featured === 'true') filtered = filtered.filter(p => p.featured);
    if (newArrivals === 'true') filtered = filtered.filter(p => p.new);
    if (search) filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.tags.some(t => t.includes(search.toLowerCase())));
    const total = filtered.length;
    const start = (page - 1) * limit;
    filtered = filtered.slice(start, start + Number(limit));
    res.json({ success: true, products: filtered, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    if (isMongoConnected()) {
      const product = await Product.findById(req.params.id);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
      return res.json({ success: true, product });
    }
    const product = SEED_PRODUCTS.find((p, i) => p._id === req.params.id || String(i + 1) === req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/products — admin
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/products/:id — admin
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/products/:id — admin
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:id/recommendations — AI complete the look
router.get('/:id/recommendations', async (req, res) => {
  try {
    let product;
    if (isMongoConnected()) {
      product = await Product.findById(req.params.id);
    } else {
      product = SEED_PRODUCTS.find((p, i) => p._id === req.params.id || String(i + 1) === req.params.id);
    }
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    // Suggest items from different categories
    const oppositeCategory = { tops: 'bottoms', bottoms: 'tops', dresses: 'footwear', outerwear: 'tops', footwear: 'bottoms', accessories: 'tops' };
    const relatedCats = [oppositeCategory[product.category] || 'tops', 'accessories'];
    let recs = [];
    if (isMongoConnected()) {
      for (const cat of relatedCats) {
        const items = await Product.find({ category: cat, gender: { $in: [product.gender, 'unisex'] }, _id: { $ne: product._id } }).limit(3);
        recs = recs.concat(items);
      }
    } else {
      for (const cat of relatedCats) {
        const items = SEED_PRODUCTS.filter(p => p.category === cat && p !== product).slice(0, 3);
        recs = recs.concat(items);
      }
    }
    res.json({ success: true, recommendations: recs.slice(0, 6) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
