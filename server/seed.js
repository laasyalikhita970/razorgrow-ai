require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  {
    name: 'AuraSound Pro Wireless Earbuds',
    description: 'Active Noise Cancelling Bluetooth 5.3 earbuds with 36hr battery life, IPX7 water resistance, and crystal-clear spatial audio.',
    price: 3499,
    stock: 25,
    category: 'Audio',
    tags: ['earbuds', 'audio', 'anc', 'wireless', 'bluetooth', 'music', 'work from home'],
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80',
  },
  {
    name: 'Chronos Smartwatch Ultra',
    description: '1.43-inch AMOLED display, SpO2 & 24/7 heart rate monitor, GPS fitness tracking, titanium chassis with 14-day battery life.',
    price: 4999,
    stock: 18,
    category: 'Wearables',
    tags: ['smartwatch', 'fitness', 'wearable', 'gps', 'health', 'tracker'],
    imageUrl: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&q=80',
  },
  {
    name: 'ErgoLift Aluminum Laptop Stand',
    description: 'Fully adjustable ergonomic laptop riser with dual-hinge design, anti-slip silicone pads, and optimized ventilation airflow.',
    price: 1899,
    stock: 40,
    category: 'Accessories',
    tags: ['laptop stand', 'ergonomic', 'desk setup', 'productivity', 'accessories', 'wfh'],
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80',
  },
  {
    name: 'HyperConnect 8-in-1 USB-C Hub',
    description: 'Thunderbolt compatible multiport adapter: 4K@60Hz HDMI, 100W Power Delivery, 3x USB 3.2, SD/TF reader, Gigabit Ethernet.',
    price: 2499,
    stock: 30,
    category: 'Accessories',
    tags: ['usb-c hub', 'adapter', 'dongle', 'macbook', 'connectivity', 'hdmi'],
    imageUrl: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&q=80',
  },
  {
    name: 'ApexTactile RGB Mechanical Keyboard',
    description: 'Hot-swappable tactile switches, double-shot PBT keycaps, per-key RGB lighting, CNC aluminum body with sound-dampening foam.',
    price: 5499,
    stock: 15,
    category: 'Peripherals',
    tags: ['mechanical keyboard', 'keyboard', 'gaming', 'typing', 'rgb', 'desk setup'],
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
  },
  {
    
    name: 'GlowPad Studio Desk Mat',
    description: 'Water-repellent micro-textured vegan leather desk mat with stitched edges, providing smooth mouse glide and desk protection.',
    price: 999,
    stock: 50,
    category: 'Accessories',
    tags: ['desk mat', 'mouse pad', 'accessories', 'desk setup', 'workspace'],
    imageUrl: 'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?w=600&q=80',
  },
];

async function seedDatabase() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/razorgrow_ai';
  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB successfully.');

    console.log('Clearing existing product catalog...');
    await Product.deleteMany({});

    console.log(`Seeding ${products.length} merchant products...`);
    const inserted = await Product.insertMany(products);
    console.log(`Successfully seeded ${inserted.length} products:`);
    inserted.forEach((p) => {
      console.log(`  - [${p._id}] ${p.name} (₹${p.price} | Stock: ${p.stock})`);
    });

    console.log('\nSeed process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
