const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { knex } = require('../database/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders - Place order (checkout)
router.post('/', authenticate, async (req, res) => {
  const trx = await knex.transaction();
  try {
    const { shipping_name, shipping_phone, shipping_address, shipping_city, shipping_pincode } = req.body;

    // Validate shipping info
    if (!shipping_name || !shipping_phone || !shipping_address || !shipping_city || !shipping_pincode) {
      await trx.rollback();
      return res.status(400).json({ success: false, message: 'All shipping fields are required.' });
    }

    // Get user's cart
    const cartItems = await trx('cart')
      .join('products', 'cart.product_id', 'products.id')
      .where('cart.user_id', req.user.id)
      .select('cart.*', 'products.name', 'products.image', 'products.price', 'products.stock', 'products.is_active');

    // Validate cart is not empty
    if (!cartItems.length) {
      await trx.rollback();
      return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    }

    // Validate stock for each item and check product availability
    const stockErrors = [];
    for (const item of cartItems) {
      const stock = Number(item.stock);
      if (!item.is_active) {
        stockErrors.push(`"${item.name}" is no longer available.`);
        continue;
      }
      if (stock === 0) {
        stockErrors.push(`"${item.name}" is out of stock.`);
      } else if (item.quantity > stock) {
        stockErrors.push(`"${item.name}" only has ${stock} units left (you have ${item.quantity} in cart).`);
      }
    }

    if (stockErrors.length) {
      await trx.rollback();
      return res.status(400).json({ success: false, message: stockErrors.join(' '), errors: stockErrors });
    }

    // Calculate total
    const total = cartItems.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);

    // Create order
    const orderId = uuidv4();
    await trx('orders').insert({
      id: orderId,
      user_id: req.user.id,
      status: 'Pending',
      total: parseFloat(total.toFixed(2)),
      shipping_name,
      shipping_phone,
      shipping_address,
      shipping_city,
      shipping_pincode,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // Create order items + decrement stock
    for (const item of cartItems) {
      await trx('order_items').insert({
        id: uuidv4(),
        order_id: orderId,
        product_id: item.product_id,
        product_name: item.name,
        product_image: item.image,
        size: item.size,
        quantity: item.quantity,
        price: parseFloat(item.price),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      // Atomic decrement: only succeeds if enough stock remains.
      // This closes the race window between validation and write
      // (e.g. two users buying the last unit concurrently).
      const updated = await trx('products')
        .where({ id: item.product_id })
        .where('stock', '>=', item.quantity)
        .decrement('stock', item.quantity);

      if (updated === 0) {
        await trx.rollback();
        return res.status(400).json({
          success: false,
          message: `"${item.name}" just went out of stock. Please review your cart.`
        });
      }
    }

    // Clear cart
    await trx('cart').where({ user_id: req.user.id }).del();

    await trx.commit();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      orderId,
      orderNumber: `ORD-${new Date().getFullYear()}-${orderId.slice(0, 5).toUpperCase()}`
    });
  } catch (err) {
    await trx.rollback();
    console.error('Checkout error:', err);
    res.status(500).json({ success: false, message: 'Server error during checkout.' });
  }
});

// GET /api/orders - Get user's orders (or all orders for admin)
router.get('/', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Admin: join users to get customer name + email
    if (req.user.role === 'admin') {
      let query = knex('orders')
        .join('users', 'orders.user_id', 'users.id')
        .select('orders.*', 'users.name as customer_name', 'users.email as customer_email');

      if (status) query = query.where('orders.status', status);

      const [{ count: total }, orders] = await Promise.all([
        query.clone().count('orders.id as count').first(),
        query.clone().orderBy('orders.created_at', 'desc').limit(parseInt(limit)).offset(offset)
      ]);

      const ordersWithItems = await Promise.all(orders.map(async (order) => {
        const items = await knex('order_items').where({ order_id: order.id });
        return { ...order, items };
      }));

      return res.json({
        success: true,
        orders: ordersWithItems,
        pagination: {
          total: parseInt(total),
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(parseInt(total) / parseInt(limit))
        }
      });
    }

    // Customer: own orders only (BR-05)
    let query = knex('orders').where({ user_id: req.user.id });
    if (status) query = query.where({ status });

    const [{ count: total }, orders] = await Promise.all([
      query.clone().count('id as count').first(),
      query.clone().orderBy('created_at', 'desc').limit(parseInt(limit)).offset(offset)
    ]);

    const ordersWithItems = await Promise.all(orders.map(async (order) => {
      const items = await knex('order_items').where({ order_id: order.id });
      return { ...order, items };
    }));

    res.json({
      success: true,
      orders: ordersWithItems,
      pagination: {
        total: parseInt(total),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(parseInt(total) / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/orders/:id - Get single order
router.get('/:id', authenticate, async (req, res) => {
  try {
    let query = knex('orders').where({ id: req.params.id });

    // Customers can only see their own orders (BR-05)
    if (req.user.role !== 'admin') {
      query = query.where({ user_id: req.user.id });
    }

    const order = await query.first();
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const items = await knex('order_items').where({ order_id: order.id });

    res.json({ success: true, order: { ...order, items } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/orders/:id/cancel - Cancel order (customer or admin)
router.put('/:id/cancel', authenticate, async (req, res) => {
  const trx = await knex.transaction();
  try {
    let query = trx('orders').where({ id: req.params.id });
    if (req.user.role !== 'admin') {
      query = query.where({ user_id: req.user.id });
    }

    const order = await query.first();
    if (!order) {
      await trx.rollback();
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Delivered orders cannot be cancelled (BR rule)
    if (order.status === 'Delivered') {
      await trx.rollback();
      return res.status(400).json({ success: false, message: 'Delivered orders cannot be cancelled.' });
    }

    // Customers can only cancel Pending or Confirmed orders (BR-08)
    if (req.user.role !== 'admin' && !['Pending', 'Confirmed'].includes(order.status)) {
      await trx.rollback();
      return res.status(400).json({ success: false, message: 'Only Pending or Confirmed orders can be cancelled.' });
    }

    // Restore stock for each item inside the transaction
    const items = await trx('order_items').where({ order_id: order.id });
    for (const item of items) {
      await trx('products').where({ id: item.product_id }).increment('stock', item.quantity);
    }

    await trx('orders').where({ id: req.params.id }).update({
      status: 'Cancelled',
      updated_at: new Date().toISOString()
    });

    await trx.commit();
    res.json({ success: true, message: 'Order cancelled successfully.' });
  } catch (err) {
    await trx.rollback();
    console.error('Cancel order error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/orders/:id/status - Admin: update order status
router.put('/:id/status', authenticate, requireAdmin, async (req, res) => {
  const trx = await knex.transaction();
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      await trx.rollback();
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const order = await trx('orders').where({ id: req.params.id }).first();
    if (!order) {
      await trx.rollback();
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Delivered orders cannot be changed (BR-09)
    if (order.status === 'Delivered') {
      await trx.rollback();
      return res.status(400).json({ success: false, message: 'Delivered orders cannot be changed.' });
    }

    // If transitioning to Cancelled, restore stock
    if (status === 'Cancelled' && order.status !== 'Cancelled') {
      const items = await trx('order_items').where({ order_id: order.id });
      for (const item of items) {
        await trx('products').where({ id: item.product_id }).increment('stock', item.quantity);
      }
    }

    await trx('orders').where({ id: req.params.id }).update({
      status,
      updated_at: new Date().toISOString()
    });

    await trx.commit();
    res.json({ success: true, message: `Order status updated to ${status}.` });
  } catch (err) {
    await trx.rollback();
    console.error('Update order status error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
