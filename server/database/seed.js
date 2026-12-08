const { knex, initializeDatabase } = require('./db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

async function seed() {
  await initializeDatabase();

  // Clear existing data
  await knex('order_items').del();
  await knex('orders').del();
  await knex('cart').del();
  await knex('products').del();
  await knex('users').del();

  // Seed admin user
  const adminPassword = await bcrypt.hash('Admin@1234', 10);
  await knex('users').insert({
    id: uuidv4(),
    name: 'Admin',
    email: 'admin@navia.com',
    password: adminPassword,
    role: 'admin',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  // Seed demo customer
  const customerPassword = await bcrypt.hash('Customer@123', 10);
  await knex('users').insert({
    id: uuidv4(),
    name: 'Harish',
    email: 'harish@demo.com',
    password: customerPassword,
    role: 'customer',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  // Seed products
  const products = [
    {
      id: uuidv4(),
      name: 'Ivory Linen Blazer',
      image: '/images/product-1.jpg',
      price: 189.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
      stock: 15,
      description: 'A classic ivory linen blazer with a relaxed silhouette. Perfect for both casual and smart occasions. Features two front pockets and a single button closure.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Silk Wrap Dress',
      image: '/images/product-2.jpg',
      price: 245.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L']),
      stock: 8,
      description: 'Elegant silk wrap dress with a floral print. Adjustable tie waist, V-neckline. Dry clean only.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Tailored Wool Trousers',
      image: '/images/product-3.jpg',
      price: 165.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
      stock: 12,
      description: 'High-waisted tailored trousers in a lightweight wool blend. Straight-leg cut with side pockets.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Merino Crew Neck Sweater',
      image: '/images/product-4.jpg',
      price: 128.00,
      category: 'Men',
      sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
      stock: 20,
      description: 'Ultra-soft merino wool crew neck sweater. Ribbed cuffs and hem. Available in multiple colorways.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Slim Fit Oxford Shirt',
      image: '/images/product-5.jpg',
      price: 95.00,
      category: 'Men',
      sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
      stock: 25,
      description: 'Classic slim fit Oxford shirt in premium cotton. Button-down collar, chest pocket, machine washable.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Cashmere Scarf',
      image: '/images/product-6.jpg',
      price: 110.00,
      category: 'Accessories',
      sizes: JSON.stringify(['One Size']),
      stock: 30,
      description: 'Luxuriously soft pure cashmere scarf. 180cm length, fringed ends. A timeless wardrobe essential.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Leather Tote Bag',
      image: '/images/product-7.jpg',
      price: 320.00,
      category: 'Accessories',
      sizes: JSON.stringify(['One Size']),
      stock: 5,
      description: 'Full-grain leather tote bag with interior zip pocket. Spacious main compartment, magnetic snap closure.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Linen Wide-Leg Pants',
      image: '/images/product-8.jpg',
      price: 140.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
      stock: 18,
      description: 'Relaxed wide-leg linen pants with elastic waistband and drawstring. Perfect for warm weather.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Chino Slim Trousers',
      image: '/images/product-9.jpg',
      price: 115.00,
      category: 'Men',
      sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
      stock: 22,
      description: 'Smart casual slim fit chino trousers in stretch cotton. Five-pocket styling, mid-rise waist.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Silk Camisole Top',
      image: '/images/product-10.jpg',
      price: 88.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L']),
      stock: 4,
      description: 'Delicate silk camisole with adjustable spaghetti straps and lace trim. Wear alone or layered.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Gold Hoop Earrings',
      image: '/images/product-11.jpg',
      price: 65.00,
      category: 'Accessories',
      sizes: JSON.stringify(['One Size']),
      stock: 50,
      description: '18k gold-plated large hoop earrings. 5cm diameter. Lightweight and comfortable for all-day wear.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Structured Blazer',
      image: '/images/product-12.jpg',
      price: 220.00,
      category: 'Men',
      sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
      stock: 3,
      description: 'Sharp structured blazer in Italian wool blend. Notch lapel, two-button closure, fully lined.',
      is_active: 1
    },
    // --- New products ---
    {
      id: uuidv4(),
      name: 'Floral Midi Dress',
      image: '/images/product-13.jpg',
      price: 175.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L']),
      stock: 14,
      description: 'Lightweight floral print midi dress with a flattering A-line silhouette. Concealed back zip, lined.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'High-Rise Denim Jeans',
      image: '/images/product-14.jpg',
      price: 135.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
      stock: 20,
      description: 'Classic high-rise straight-leg denim jeans in a medium wash. Five-pocket styling, stretch cotton blend.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Quilted Puffer Jacket',
      image: '/images/product-15.jpg',
      price: 290.00,
      category: 'Men',
      sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
      stock: 10,
      description: 'Lightweight quilted puffer jacket with a water-resistant shell. Packable design with zip pockets.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Leather Crossbody Bag',
      image: '/images/product-16.jpg',
      price: 215.00,
      category: 'Accessories',
      sizes: JSON.stringify(['One Size']),
      stock: 7,
      description: 'Compact pebbled leather crossbody with an adjustable strap. Zip closure, card slots inside.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Oversized Trench Coat',
      image: '/images/product-17.jpg',
      price: 340.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
      stock: 6,
      description: 'Timeless oversized trench coat in a cotton-gabardine blend. Storm flap, D-ring belt, fully lined.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Cotton Crew Neck Tee',
      image: '/images/product-18.jpg',
      price: 55.00,
      category: 'Men',
      sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
      stock: 40,
      description: 'Relaxed fit 100% organic cotton crew neck tee. Short sleeves, pre-washed for softness.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Classic White T-Shirt',
      image: '/images/product-19.jpg',
      price: 45.00,
      category: 'Men',
      sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
      stock: 50,
      description: 'Essential slim-fit white T-shirt in premium Supima cotton. Crew neck, reinforced shoulder seams.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Suede Chelsea Boots',
      image: '/images/product-20.jpg',
      price: 265.00,
      category: 'Accessories',
      sizes: JSON.stringify(['36', '37', '38', '39', '40', '41']),
      stock: 9,
      description: 'Supple suede Chelsea boots with elastic side panels and a low stacked heel. Leather-lined interior.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Aviator Sunglasses',
      image: '/images/product-21.jpg',
      price: 98.00,
      category: 'Accessories',
      sizes: JSON.stringify(['One Size']),
      stock: 28,
      description: 'Classic gold-frame aviator sunglasses with UV400 polarised lenses. Lightweight metal frame.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Pearl Drop Necklace',
      image: '/images/product-22.jpg',
      price: 78.00,
      category: 'Accessories',
      sizes: JSON.stringify(['One Size']),
      stock: 35,
      description: 'Delicate freshwater pearl drop necklace on a gold-plated chain. 45cm length with lobster clasp.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Linen Shirt Dress',
      image: '/images/product-23.jpg',
      price: 158.00,
      category: 'Women',
      sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
      stock: 12,
      description: 'Relaxed shirt dress in breathable linen. Belted waist, chest pockets, button-down front.',
      is_active: 1
    },
    {
      id: uuidv4(),
      name: 'Classic Polo Shirt',
      image: '/images/product-24.jpg',
      price: 85.00,
      category: 'Men',
      sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
      stock: 32,
      description: 'Timeless piqué cotton polo shirt with a two-button placket and ribbed collar and cuffs.',
      is_active: 1
    }
  ];

  for (const product of products) {
    await knex('products').insert({
      ...product,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
  }

  console.log('✓ Seeded 2 users (1 admin, 1 customer)');
  console.log('✓ Seeded 24 products');
  console.log('');
  console.log('Admin credentials:');
  console.log('  Email:    admin@navia.com');
  console.log('  Password: Admin@1234');
  console.log('');
  console.log('Demo customer:');
  console.log('  Email:    harish@demo.com');
  console.log('  Password: Customer@123');

  await knex.destroy();
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
