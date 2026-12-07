const express = require('express');
const { knex } = require('../database/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();
const LOW_STOCK_THRESHOLD = parseInt(process.env.LOW_STOCK_THRESHOLD) || 5;

// GET /api/dashboard/customer - Customer dashboard
router.get('/customer', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    // Total orders and total spent
    const stats = await knex('orders')
      .where({ user_id: userId })
      .select(
        knex.raw('COUNT(*) as total_orders'),
        knex.raw('SUM(CASE WHEN status != "Cancelled" THEN total ELSE 0 END) as total_spent'),
        knex.raw('COUNT(CASE WHEN status = "Pending" THEN 1 END) as pending_orders'),
        knex.raw('COUNT(CASE WHEN status = "Delivered" THEN 1 END) as delivered_orders')
      )
      .first();

    // Recent purchases (last 5 orders)
    const recentOrders = await knex('orders')
      .where({ user_id: userId })
      .orderBy('created_at', 'desc')
      .limit(5);

    const recentWithItems = await Promise.all(recentOrders.map(async (order) => {
      const items = await knex('order_items').where({ order_id: order.id }).limit(3);
      return { ...order, items };
    }));

    res.json({
      success: true,
      stats: {
        total_orders: parseInt(stats.total_orders) || 0,
        total_spent: parseFloat(stats.total_spent) || 0,
        pending_orders: parseInt(stats.pending_orders) || 0,
        delivered_orders: parseInt(stats.delivered_orders) || 0
      },
      recent_orders: recentWithItems
    });
  } catch (err) {
    console.error('Customer dashboard error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/dashboard/admin - Admin dashboard
router.get('/admin', authenticate, requireAdmin, async (req, res) => {
  try {
    // Total users
    const { total_users } = await knex('users').count('id as total_users').first();

    // Total products (active)
    const { total_products } = await knex('products').where({ is_active: 1 }).count('id as total_products').first();

    // Total orders and revenue
    const orderStats = await knex('orders')
      .select(
        knex.raw('COUNT(*) as total_orders'),
        knex.raw('SUM(CASE WHEN status != "Cancelled" THEN total ELSE 0 END) as revenue')
      )
      .first();

    // Low stock products
    const lowStockProducts = await knex('products')
      .where({ is_active: 1 })
      .where('stock', '<=', LOW_STOCK_THRESHOLD)
      .orderBy('stock', 'asc')
      .select('id', 'name', 'stock', 'category', 'image');

    // Recent orders (last 10)
    const recentOrders = await knex('orders')
      .join('users', 'orders.user_id', 'users.id')
      .select('orders.*', 'users.name as customer_name', 'users.email as customer_email')
      .orderBy('orders.created_at', 'desc')
      .limit(10);

    // Orders by status
    const ordersByStatus = await knex('orders')
      .groupBy('status')
      .select('status', knex.raw('COUNT(*) as count'));

    res.json({
      success: true,
      stats: {
        total_users: parseInt(total_users) || 0,
        total_products: parseInt(total_products) || 0,
        total_orders: parseInt(orderStats.total_orders) || 0,
        revenue: parseFloat(orderStats.revenue) || 0
      },
      low_stock_products: lowStockProducts,
      recent_orders: recentOrders,
      orders_by_status: ordersByStatus
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/dashboard/admin/users - Admin: list all users
router.get('/admin/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [{ count: total }, users] = await Promise.all([
      knex('users').count('id as count').first(),
      knex('users')
        .select('id', 'name', 'email', 'mobile', 'role', 'created_at')
        .orderBy('created_at', 'desc')
        .limit(parseInt(limit))
        .offset(offset)
    ]);

    res.json({
      success: true,
      users,
      pagination: {
        total: parseInt(total),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
