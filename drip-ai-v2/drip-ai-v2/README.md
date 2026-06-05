# DRIP AI — Full-Stack Fashion Platform v2.0

> Premium MERN stack fashion e-commerce with AI virtual try-on, outfit builder, and 30+ product catalog.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (optional — app works in demo mode without it)
- Gemini API key (for AI features)

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in your MONGODB_URI and GEMINI_API_KEY
npm run dev            # starts on :5000
npm run seed           # seed 30+ products to MongoDB (optional)
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # fill in VITE_GEMINI_API_KEY
npm run dev            # starts on :5173
```

---

## ✅ Features v2.0

### Core MERN
- **Real MongoDB** — 30+ products seeded, full CRUD
- **JWT Auth** — register, login, `/api/auth/*` routes, token middleware
- **Orders collection** — status tracking (confirmed → processing → shipped → delivered)
- **Text search** — MongoDB text indexes + debounced autocomplete

### User Features
- **Dashboard** — order history, wishlist, body measurements, saved outfits
- **Product Reviews** — star ratings, review text, real avg ratings
- **Size Recommendation** — AI cross-references body measurements with product fitStyle
- **"Complete the Look"** — AI suggests complementary items on product pages

### AI / Differentiator
- **Outfit Builder** — drag-and-drop style, AI styling suggestions, save outfits
- **Virtual Try-On** — 35 clothing items, Gemini Vision image generation
- **Style Analysis** — AI analyses uploaded photos for body type, skin tone, recommendations
- **AI Chat Bot** — context-aware fashion assistant with user profile integration

### Admin Panel
- `/admin` — protected by role:admin
- Product management (add/edit/delete)
- Order management with status updates
- Revenue and stats dashboard

### Production Readiness
- **Helmet** — security headers
- **Rate Limiting** — 200/15min default, 30/15min on AI endpoints
- **Pagination** — `?page=1&limit=12` on all product endpoints
- **Error Boundaries** — graceful UI error handling
- **Loading Skeletons** — smooth loading states

---

## 🗂 Project Structure

```
drip-ai/
├── backend/
│   ├── src/
│   │   ├── models/        User, Product, Order, Review
│   │   ├── routes/        auth, products, orders, reviews, ai, admin
│   │   ├── middleware/    auth.js (JWT, optionalAuth, requireAdmin)
│   │   ├── seed.js        seeds 30+ products
│   │   └── index.js       Express server with helmet + rate limiting
│   └── package.json
└── frontend/
    └── src/
        ├── pages/         Home, Shop, ProductDetail, Cart, Checkout,
        │                  Auth, Dashboard, Admin, OutfitBuilder, WatchYourself
        ├── components/    Navbar, ProductCard, AIStyleBot, ErrorBoundary
        └── context/       AppContext (cart, wishlist, user, token)
```

## 🔑 Environment Variables

### Backend `.env`
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for JWT signing |
| `GEMINI_API_KEY` | Google Gemini API key |

### Frontend `.env`
| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL |
| `VITE_GEMINI_API_KEY` | Gemini key for client-side try-on |

## 👤 Default Admin
Register any user, then manually update their role in MongoDB:
```js
db.users.updateOne({ email: "admin@drip.com" }, { $set: { role: "admin" } })
```

## 📦 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | ✓ | Current user |
| PUT | `/api/auth/profile` | ✓ | Update profile/measurements |
| POST | `/api/auth/wishlist/:id` | ✓ | Toggle wishlist |
| POST | `/api/auth/outfits` | ✓ | Save outfit |
| GET | `/api/products` | — | List (paginated, filterable) |
| GET | `/api/products/:id` | — | Single product |
| GET | `/api/products/:id/recommendations` | — | Complete the look |
| POST | `/api/orders` | optional | Create order |
| GET | `/api/orders/my` | ✓ | User's orders |
| GET | `/api/reviews/:productId` | — | Product reviews |
| POST | `/api/reviews/:productId` | ✓ | Submit review |
| POST | `/api/ai/chat` | optional | AI fashion chat |
| POST | `/api/ai/size-recommend` | optional | AI size recommendation |
| POST | `/api/ai/complete-look` | — | Complete the look AI |
| GET | `/api/admin/stats` | admin | Dashboard stats |
