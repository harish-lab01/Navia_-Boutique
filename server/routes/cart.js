const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { knex } = require('../database/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/cart - Get user's cart
router.get('/', authenticate, async (req, res) => {
  try {
    const cartItems = await knex('cart')
      .join('products', 'cart.product_id', 'products.id')
      .where('cart.user_id', req.user.id)
      .select(
        'cart.id',
        'cart.product_id',
        'cart.size',
        'cart.quantity',
        'products.name',
        'products.image',
        'products.price',
        'products.stock',
        'products.category',
        'products.is_active'
      );

    const items = cartItems.map(item => ({
      ...item,
      subtotal: parseFloat(item.price) * item.quantity
    }));

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    res.json({ success: true, items, total: parseFloat(total.toFixed(2)), count: items.length });
  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/cart - Add item to cart
router.post('/', authenticate, async (req, res) => {
  try {
    const { product_id, size, quantity = 1 } = req.body;

    if (!product_id) return res.status(400).json({ success: false, message: 'Product ID is required.' });
    if (!size) return res.status(400).json({ success: false, message: 'Size is required.' });

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
    }

    // Check product exists and is available
    const product = await knex('products').where({ id: product_id, is_active: 1 }).first();
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    const stock = Number(product.stock);
    if (stock <= 0) return res.status(400).json({ success: false, message: 'Product is out of stock.' });

    // Check if same product+size already in cart
    const existing = await knex('cart')
      .where({ user_id: req.user.id, product_id, size })
      .first();

    if (existing) {
      // Update quantity instead of creating duplicate
      const newQty = existing.quantity + qty;
      if (newQty > stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${stock} units available. You already have ${existing.quantity} in your cart.`
        });
      }

      await knex('cart').where({ id: existing.id }).update({
        quantity: newQty,
        updated_at: new Date().toISOString()
      });

      return res.json({ success: true, message: 'Cart updated.', action: 'updated' });
    }

    // Validate quantity against stock
    if (qty > stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${stock} units available.`
      });
    }

    await knex('cart').insert({
      id: uuidv4(),
      user_id: req.user.id,
      product_id,
      size,
      quantity: qty,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    res.status(201).json({ success: true, message: 'Item added to cart.', action: 'added' });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/cart/:id - Update cart item quantity
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { quantity } = req.body;
    const qty = parseInt(quantity);

    if (isNaN(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
    }

    const cartItem = await knex('cart').where({ id: req.params.id, user_id: req.user.id }).first();
    if (!cartItem) return res.status(404).json({ success: false, message: 'Cart item not found.' });

    const product = await knex('products').where({ id: cartItem.product_id }).first();
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const stock = Number(product.stock);
    if (qty > stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${stock} units available.`
      });
    }

    await knex('cart').where({ id: req.params.id }).update({
      quantity: qty,
      updated_at: new Date().toISOString()
    });

    res.json({ success: true, message: 'Cart updated.' });
  } catch (err) {
    console.error('Update cart error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/cart/:id - Remove item from cart
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const cartItem = await knex('cart').where({ id: req.params.id, user_id: req.user.id }).first();
    if (!cartItem) return res.status(404).json({ success: false, message: 'Cart item not found.' });

    await knex('cart').where({ id: req.params.id }).del();
    res.json({ success: true, message: 'Item removed from cart.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/cart - Clear entire cart
router.delete('/', authenticate, async (req, res) => {
  try {
    await knex('cart').where({ user_id: req.user.id }).del();
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
