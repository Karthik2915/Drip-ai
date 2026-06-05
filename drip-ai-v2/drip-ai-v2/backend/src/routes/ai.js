import express from 'express';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_TEXT_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;

// ── AI Chat endpoint ──────────────────────────────────────────────────────────
router.post('/chat', optionalAuth, async (req, res) => {
  const { messages, userImage, productContext } = req.body;
  const userProfile = req.user?.bodyProfile ? `User measurements: height ${req.user.bodyProfile.height}cm, chest ${req.user.bodyProfile.chest}cm, waist ${req.user.bodyProfile.waist}cm.` : '';

  const systemPrompt = `You are DRIP AI, a cutting-edge fashion assistant for DRIP clothing store (India). You are stylish, enthusiastic, and deeply knowledgeable about fashion.

Capabilities: style recommendations, fit analysis, size guidance, outfit building, "complete the look" suggestions.
${userProfile}
Product Context: ${productContext || 'Streetwear, casual, ethnic and premium fashion. Prices in INR.'}
${userImage ? 'The user has shared their photo. Analyze body type, style aesthetic, give personalized recommendations. Be encouraging.' : ''}

Rules: Always positive & body-positive. Give specific actionable advice. Reference specific products when relevant. Keep responses concise (2-4 sentences). Use emojis sparingly.`;

  try {
    const parts = [{ text: systemPrompt + '\n\nUser: ' + (messages[messages.length - 1]?.content || '') }];
    if (userImage) parts.unshift({ inline_data: { mime_type: 'image/jpeg', data: userImage } });
    const response = await fetch(GEMINI_TEXT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { maxOutputTokens: 500, temperature: 0.8 } })
    });
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm having trouble connecting right now. Please try again!";
    res.json({ success: true, message: text });
  } catch (err) {
    res.status(500).json({ success: false, message: 'AI temporarily unavailable', error: err.message });
  }
});

// ── Style analysis ────────────────────────────────────────────────────────────
router.post('/analyze-style', async (req, res) => {
  const { userImage, preferences } = req.body;
  const prompt = userImage
    ? `Analyze this person's style and body type. Provide: 1) Body type classification, 2) Skin tone assessment, 3) Recommended clothing styles, 4) Colors that would suit them, 5) Specific recommendations. Be encouraging. Respond ONLY with valid JSON, no markdown, no backticks. Keys: bodyType, skinTone, recommendedStyles (array), recommendedColors (array), topPicks (array).`
    : `Based on preferences: ${JSON.stringify(preferences)}, suggest a style profile. Respond ONLY with valid JSON, no backticks. Keys: bodyType, recommendedStyles (array), recommendedColors (array), topPicks (array).`;
  try {
    const parts = [{ text: prompt }];
    if (userImage) parts.unshift({ inline_data: { mime_type: 'image/jpeg', data: userImage } });
    const response = await fetch(GEMINI_TEXT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { maxOutputTokens: 800, temperature: 0.4 } })
    });
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    try {
      const clean = text.replace(/```json|```/g, '').trim();
      res.json({ success: true, analysis: JSON.parse(clean) });
    } catch {
      res.json({ success: true, analysis: { bodyType: 'Athletic', skinTone: 'Medium', recommendedStyles: ['Streetwear', 'Casual', 'Smart Casual'], recommendedColors: ['Black', 'White', 'Navy', 'Olive'], topPicks: [] } });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Size recommendation ───────────────────────────────────────────────────────
router.post('/size-recommend', optionalAuth, async (req, res) => {
  const { bodyProfile, product } = req.body;
  const profile = bodyProfile || req.user?.bodyProfile;
  if (!profile || !product) return res.status(400).json({ success: false, message: 'Body profile and product required' });
  const prompt = `Given these body measurements: height ${profile.height}cm, weight ${profile.weight}kg, chest ${profile.chest}cm, waist ${profile.waist}cm, hips ${profile.hips}cm, body type: ${profile.bodyType}.
Product: "${product.name}" (${product.fitStyle} fit, category: ${product.category}), available sizes: ${product.sizes?.join(', ')}.
Recommend the best size and explain briefly why. Respond ONLY in JSON: { "recommendedSize": "M", "confidence": "high", "reasoning": "..." }`;
  try {
    const response = await fetch(GEMINI_TEXT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 300, temperature: 0.2 } })
    });
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const clean = text.replace(/```json|```/g, '').trim();
    res.json({ success: true, ...JSON.parse(clean) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Complete the look ─────────────────────────────────────────────────────────
router.post('/complete-look', async (req, res) => {
  const { product, catalogItems } = req.body;
  const prompt = `You are a fashion stylist. Given this product: "${product.name}" (${product.category}, tags: ${product.aiTags?.join(', ')}), and this catalog of ${catalogItems?.length || 0} items, suggest 3 complementary items that complete the outfit. Be specific about why each pairing works. Respond ONLY in JSON: { "suggestions": [{ "productName": "...", "reason": "..." }] }`;
  try {
    const response = await fetch(GEMINI_TEXT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 500, temperature: 0.7 } })
    });
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const clean = text.replace(/```json|```/g, '').trim();
    res.json({ success: true, ...JSON.parse(clean) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
