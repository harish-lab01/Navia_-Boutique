require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { initializeDatabase } = require('./database/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure uploads directory exists (prevents multer crash on fresh clone)
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images and seeded product images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/wishlist', require('./routes/wishlist'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Navia Boutique API is running.', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// Initialize DB then start server
initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log('');
    console.log('  ███╗   ██╗ █████╗ ██╗   ██╗██╗ █████╗ ');
    console.log('  ████╗  ██║██╔══██╗██║   ██║██║██╔══██╗');
    console.log('  ██╔██╗ ██║███████║██║   ██║██║███████║');
    console.log('  ██║╚██╗██║██╔══██║╚██╗ ██╔╝██║██╔══██║');
    console.log('  ██║ ╚████║██║  ██║ ╚████╔╝ ██║██║  ██║');
    console.log('  ╚═╝  ╚═══╝╚═╝  ╚═╝  ╚═══╝  ╚═╝╚═╝  ╚═╝');
    console.log('');
    console.log(`  Boutique API running on http://localhost:${PORT}`);
    console.log('');
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
