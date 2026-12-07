const express = require('express');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const path = require('path');
const { knex } = require('../database/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Multer config for product images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `product-${Date.now()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const valid = allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype);
    valid ? cb(null, true) : cb(new Error('Only image files are allowed.'));
  }
});

// GET /api/products - Get all products with optional filters
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, page = 1, limit = 12 } = req.query;

    let query = knex('products').where({ is_active: 1 });

    if (search) {
      query = query.where(function () {
        this.whereILike('name', `%${search}%`)
          .orWhereILike('description', `%${search}%`)
          .orWhereILike('category', `%${search}%`);
      });
    }

    if (category && category !== 'All') {
      query = query.where({ category });
    }

    if (minPrice) query = query.where('price', '>=', parseFloat(minPrice));
    if (maxPrice) query = query.where('price', '<=', parseFloat(maxPrice));

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const totalQuery = query.clone().count('id as count').first();
    const [{ count: total }, products] = await Promise.all([
      totalQuery,
      query.clone().orderBy('created_at', 'desc').limit(parseInt(limit)).offset(offset)
    ]);

    // Parse sizes JSON
    const parsed = products.map(p => ({ ...p, sizes: JSON.parse(p.sizes || '[]') }));

    res.json({
      success: true,
      products: parsed,
      pagination: {
        total: parseInt(total),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/products/categories - Get all unique categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await knex('products')
      .where({ is_active: 1 })
      .distinct('category')
      .orderBy('category');
    res.json({ success: true, categories: categories.map(c => c.category) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await knex('products').where({ id: req.params.id, is_active: 1 }).first();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, product: { ...product, sizes: JSON.parse(product.sizes || '[]') } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/products - Admin: add product
router.post('/', authenticate, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, price, category, sizes, stock, description } = req.body;

    if (!name || !name.trim()) return res.status(400).json({ success: false, message: 'Product name is required.' });
    if (!price) return res.status(400).json({ success: false, message: 'Price is required.' });
    if (parseFloat(price) < 0) return res.status(400).json({ success: false, message: 'Price cannot be negative.' });
    if (!category) return res.status(400).json({ success: false, message: 'Category is required.' });
    if (!sizes) return res.status(400).json({ success: false, message: 'Sizes are required.' });
    if (stock !== undefined && parseInt(stock) < 0) return res.status(400).json({ success: false, message: 'Stock cannot be negative.' });

    const id = uuidv4();
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    // Parse sizes (accept string array or JSON)
    let parsedSizes;
    try {
      parsedSizes = typeof sizes === 'string' && sizes.startsWith('[')
        ? sizes
        : JSON.stringify(sizes.split(',').map(s => s.trim()));
    } catch {
      parsedSizes = JSON.stringify([sizes]);
    }

    await knex('products').insert({
      id,
      name: name.trim(),
      image,
      price: parseFloat(price),
      category,
      sizes: parsedSizes,
      stock: parseInt(stock) || 0,
      description: description ? description.trim() : null,
      is_active: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    const product = await knex('products').where({ id }).first();
    res.status(201).json({
      success: true,
      message: 'Product added successfully.',
      product: { ...product, sizes: JSON.parse(product.sizes) }
    });
  } catch (err) {
    console.error('Add product error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/products/:id - Admin: edit product
router.put('/:id', authenticate, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const product = await knex('products').where({ id: req.params.id }).first();
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const { name, price, category, sizes, stock, description } = req.body;

    if (price !== undefined && parseFloat(price) < 0) {
      return res.status(400).json({ success: false, message: 'Price cannot be negative.' });
    }
    if (stock !== undefined && parseInt(stock) < 0) {
      return res.status(400).json({ success: false, message: 'Stock cannot be negative.' });
    }

    let parsedSizes = product.sizes;
    if (sizes) {
      try {
        parsedSizes = typeof sizes === 'string' && sizes.startsWith('[')
          ? sizes
          : JSON.stringify(sizes.split(',').map(s => s.trim()));
      } catch {
        parsedSizes = JSON.stringify([sizes]);
      }
    }

    const image = req.file ? `/uploads/${req.file.filename}` : product.image;

    await knex('products').where({ id: req.params.id }).update({
      name: name ? name.trim() : product.name,
      image,
      price: price !== undefined ? parseFloat(price) : product.price,
      category: category || product.category,
      sizes: parsedSizes,
      stock: stock !== undefined ? parseInt(stock) : product.stock,
      description: description !== undefined ? description.trim() : product.description,
      updated_at: new Date().toISOString()
    });

    const updated = await knex('products').where({ id: req.params.id }).first();
    res.json({
      success: true,
      message: 'Product updated successfully.',
      product: { ...updated, sizes: JSON.parse(updated.sizes) }
    });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/products/:id - Admin: soft delete product
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const product = await knex('products').where({ id: req.params.id }).first();
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    await knex('products').where({ id: req.params.id }).update({
      is_active: 0,
      updated_at: new Date().toISOString()
    });

    res.json({ success: true, message: 'Product removed successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
