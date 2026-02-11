import 'dotenv/config';
import mongoose from 'mongoose';

import Product from './models/product.model.js';
import Customer from './models/customer.model.js';
import Sale from './models/sale.model.js';

const DB = process.env.DB_CONNECTION_STRING;

async function seed() {
  try {
    console.log('🔌 Connecting to database...');
    await mongoose.connect(DB);
    console.log(`✅ Database connected to ${DB}`);

    // Limpiar colecciones
    await Product.deleteMany();
    await Customer.deleteMany();
    await Sale.deleteMany();

    console.log('🌱 Seeding products...');
    const products = await Product.insertMany([
      {
        name: 'Café Americano',
        price: 30,
        stock: 50,
        category: 'coffee',
        image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93'
      },
      {
        name: 'Café Latte',
        price: 40,
        stock: 40,
        category: 'coffee',
        image: 'https://images.unsplash.com/photo-1521305916504-4a1121188589'
      },
      {
        name: 'Capuccino',
        price: 45,
        stock: 35,
        category: 'coffee',
        image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348'
      },
      {
        name: 'Té Chai',
        price: 35,
        stock: 20,
        category: 'tea',
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574'
      },
      {
        name: 'Pan dulce',
        price: 25,
        stock: 60,
        category: 'bakery',
        image: 'https://images.unsplash.com/photo-1541783245831-57d6fb0926d3'
      }
    ]);
    console.log(`✅ Seeding products... (${products.length} created)`);

    console.log('👤 Seeding customers...');
    const customers = await Customer.insertMany([
      { name: 'Juan Pérez', email: 'juan@test.com' },
      { name: 'Ana López', email: 'ana@test.com' },
      { name: 'Carlos Ruiz', email: 'carlos@test.com' }
    ]);
    console.log(`✅ Seeding customers... (${customers.length} created)`);

    console.log('🧾 Seeding sales...');
    const sales = await Sale.insertMany([
      {
        customer: customers[0]._id,
        products: [
          { product: products[0]._id, quantity: 2 },
          { product: products[4]._id, quantity: 1 }
        ],
        total: 85
      },
      {
        customer: customers[1]._id,
        products: [
          { product: products[2]._id, quantity: 1 }
        ],
        total: 45
      }
    ]);
    console.log(`✅ Seeding sales... (${sales.length} created)`);

    console.log('🎉 Done! Database ready for development.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
