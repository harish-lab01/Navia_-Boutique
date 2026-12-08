const knex = require('knex')({
  client: 'sqlite3',
  connection: {
    filename: './database/navia.db'
  },
  useNullAsDefault: true,
  pool: {
    afterCreate: (conn, cb) => {
      conn.run('PRAGMA foreign_keys = ON', cb);
    }
  }
});

async function initializeDatabase() {
  // Users table
  const hasUsers = await knex.schema.hasTable('users');
  if (!hasUsers) {
    await knex.schema.createTable('users', (table) => {
      table.string('id').primary();
      table.string('name').notNullable();
      table.string('email').unique().notNullable();
      table.string('password').notNullable();
      table.string('mobile').nullable();
      table.string('address').nullable();
      table.string('city').nullable();
      table.string('pincode').nullable();
      table.enum('role', ['customer', 'admin']).defaultTo('customer');
      table.string('reset_token').nullable();
      table.integer('reset_token_expiry').nullable();
      table.timestamps(true, true);
    });
    console.log('✓ Users table created');
  }

  // Products table
  const hasProducts = await knex.schema.hasTable('products');
  if (!hasProducts) {
    await knex.schema.createTable('products', (table) => {
      table.string('id').primary();
      table.string('name').notNullable();
      table.string('image').nullable();
      table.decimal('price', 10, 2).notNullable();
      table.string('category').notNullable();
      table.string('sizes').notNullable(); // JSON string e.g. '["S","M","L"]'
      table.integer('stock').defaultTo(0);
      table.text('description').nullable();
      table.boolean('is_active').defaultTo(true);
      table.timestamps(true, true);
    });
    console.log('✓ Products table created');
  }

  // Cart table
  const hasCart = await knex.schema.hasTable('cart');
  if (!hasCart) {
    await knex.schema.createTable('cart', (table) => {
      table.string('id').primary();
      table.string('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
      table.string('product_id').notNullable().references('id').inTable('products').onDelete('CASCADE');
      table.string('size').notNullable();
      table.integer('quantity').defaultTo(1);
      table.timestamps(true, true);
      table.unique(['user_id', 'product_id', 'size']); // No duplicate product+size combos
    });
    console.log('✓ Cart table created');
  }

  // Orders table
  const hasOrders = await knex.schema.hasTable('orders');
  if (!hasOrders) {
    await knex.schema.createTable('orders', (table) => {
      table.string('id').primary();
      table.string('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
      table.enum('status', ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']).defaultTo('Pending');
      table.decimal('total', 10, 2).notNullable();
      table.string('shipping_name').notNullable();
      table.string('shipping_phone').notNullable();
      table.string('shipping_address').notNullable();
      table.string('shipping_city').notNullable();
      table.string('shipping_pincode').notNullable();
      table.timestamps(true, true);
    });
    console.log('✓ Orders table created');
  }

  // Order Items table
  const hasOrderItems = await knex.schema.hasTable('order_items');
  if (!hasOrderItems) {
    await knex.schema.createTable('order_items', (table) => {
      table.string('id').primary();
      table.string('order_id').notNullable().references('id').inTable('orders').onDelete('CASCADE');
      table.string('product_id').notNullable().references('id').inTable('products');
      table.string('product_name').notNullable(); // snapshot at time of order
      table.string('product_image').nullable();
      table.string('size').notNullable();
      table.integer('quantity').notNullable();
      table.decimal('price', 10, 2).notNullable(); // snapshot price
      table.timestamps(true, true);
    });
    console.log('✓ Order items table created');
  }

  // Wishlist table
  const hasWishlist = await knex.schema.hasTable('wishlist');
  if (!hasWishlist) {
    await knex.schema.createTable('wishlist', (table) => {
      table.string('id').primary();
      table.string('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
      table.string('product_id').notNullable().references('id').inTable('products').onDelete('CASCADE');
      table.timestamps(true, true);
      table.unique(['user_id', 'product_id']); // No duplicate wishlist entries
    });
    console.log('✓ Wishlist table created');
  }

  console.log('✓ Database initialized successfully');
}

module.exports = { knex, initializeDatabase };
