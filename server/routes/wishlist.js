const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { knex } = require('../database/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/wishlist — Get current user's wishlist with full product data.
// Inactive products are included so the UI can show them as "Unavailable"
// rather than silently dropping items from a user's saved list.
router.get('/', authenticate, async (req, res) => {
  try {
    const items = await knex('wishlist')
      .join('products', 'wishlist.product_id', 'products.id')
      .where('wishlist.user_id', req.user.id)
      .select(
        'wishlist.id',
        'wishlist.product_id',
        'wishlist.created_at as added_at',
        'products.name',
        'products.image',
        'products.price',
        'products.category',
        'products.sizes',
        'products.stock',
        'products.is_active',
        'products.description'
      )
      .orderBy('wishlist.created_at', 'desc');

    const parsed = items.map(item => ({
      ...item,
      is_active: item.is_active === 1 || item.is_active === true,
      sizes: JSON.parse(item.sizes || '[]')
    }));

    res.json({ success: true, items: parsed, count: parsed.length });
  } catch (err) {
    console.error('Get wishlist error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/wishlist — Add product to wishlist
router.post('/', authenticate, async (req, res) => {
  try {
    const { product_id } = req.body;

    if (!product_id) {
      return res.status(400).json({ success: false, message: 'Product ID is required.' });
    }

    // Verify product exists and is active
    const product = await knex('products').where({ id: product_id, is_active: 1 }).first();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Check if already wishlisted
    const existing = await knex('wishlist')
      .where({ user_id: req.user.id, product_id })
      .first();

    if (existing) {
      return res.status(409).json({ success: false, message: 'Product already in wishlist.' });
    }

    await knex('wishlist').insert({
      id: uuidv4(),
      user_id: req.user.id,
      product_id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    res.status(201).json({ success: true, message: 'Added to wishlist.' });
  } catch (err) {
    console.error('Add to wishlist error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/wishlist/:productId — Remove product from wishlist
router.delete('/:productId', authenticate, async (req, res) => {
  try {
    const deleted = await knex('wishlist')
      .where({ user_id: req.user.id, product_id: req.params.productId })
      .del();

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Item not in wishlist.' });
    }

    res.json({ success: true, message: 'Removed from wishlist.' });
  } catch (err) {
    console.error('Remove from wishlist error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
