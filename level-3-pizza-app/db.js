const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_FILE = path.join(__dirname, 'data', 'database.json');

// Ensure data folder exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

// Initial seed data
const initialData = {
  users: [
    {
      id: 'admin_1',
      name: 'System Admin',
      email: 'admin@pizzanow.com',
      passwordHash: bcrypt.hashSync('Admin@1234', 10),
      role: 'admin',
      isVerified: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'user_1',
      name: 'Rohit Bhagat',
      email: 'rohit@example.com',
      passwordHash: bcrypt.hashSync('Rohit@1234', 10),
      role: 'user',
      isVerified: true,
      createdAt: new Date().toISOString()
    }
  ],
  inventory: {
    bases: [
      { id: 'b1', name: 'Thin Crust', price: 99, stock: 45, threshold: 20 },
      { id: 'b2', name: 'Cheese Burst', price: 179, stock: 35, threshold: 20 },
      { id: 'b3', name: 'Hand Tossed Classic', price: 129, stock: 50, threshold: 20 },
      { id: 'b4', name: 'Pan Crust', price: 139, stock: 40, threshold: 20 },
      { id: 'b5', name: 'Gluten-Free Artisan Base', price: 169, stock: 18, threshold: 20 }
    ],
    sauces: [
      { id: 's1', name: 'Classic Italian Marinara', price: 49, stock: 60, threshold: 20 },
      { id: 's2', name: 'Spicy Peri-Peri Sauce', price: 59, stock: 42, threshold: 20 },
      { id: 's3', name: 'Creamy Garlic Alfredo', price: 69, stock: 30, threshold: 20 },
      { id: 's4', name: 'Smoky Tangy BBQ', price: 55, stock: 25, threshold: 20 },
      { id: 's5', name: 'Fresh Basil Pesto Genovese', price: 79, stock: 15, threshold: 20 }
    ],
    cheeses: [
      { id: 'c1', name: '100% Whole Milk Mozzarella', price: 89, stock: 55, threshold: 20 },
      { id: 'c2', name: 'Sharp Cheddar Blend', price: 99, stock: 38, threshold: 20 },
      { id: 'c3', name: 'Aged Parmesan Shavings', price: 119, stock: 28, threshold: 20 },
      { id: 'c4', name: 'Smoked Dutch Gouda', price: 109, stock: 22, threshold: 20 },
      { id: 'c5', name: 'Organic Plant-Based Vegan Cheese', price: 129, stock: 16, threshold: 20 }
    ],
    vegetables: [
      { id: 'v1', name: 'Crisp Bell Peppers (Tricolor)', price: 35, stock: 65, threshold: 25 },
      { id: 'v2', name: 'Kalamata Black Olives', price: 45, stock: 48, threshold: 25 },
      { id: 'v3', name: 'Pickled Mexican Jalapeños', price: 39, stock: 40, threshold: 25 },
      { id: 'v4', name: 'Caramelized Red Onions', price: 29, stock: 70, threshold: 25 },
      { id: 'v5', name: 'Button Mushrooms', price: 45, stock: 32, threshold: 25 },
      { id: 'v6', name: 'Sweet Golden Corn', price: 35, stock: 55, threshold: 25 },
      { id: 'v7', name: 'Organic Baby Spinach', price: 39, stock: 19, threshold: 25 },
      { id: 'v8', name: 'Sun-Dried Tomatoes', price: 49, stock: 24, threshold: 25 }
    ]
  },
  signaturePizzas: [
    {
      id: 'sig_1',
      name: 'Margherita Royale',
      description: 'Hand tossed crust, San Marzano marinara, fresh mozzarella, extra virgin olive oil, fresh basil.',
      price: 349,
      image: '🍕',
      base: 'Hand Tossed Classic',
      sauce: 'Classic Italian Marinara',
      cheese: '100% Whole Milk Mozzarella',
      veggies: ['Sun-Dried Tomatoes', 'Organic Baby Spinach'],
      badge: 'Bestseller'
    },
    {
      id: 'sig_2',
      name: 'Fiery Peri-Peri Volcano',
      description: 'Cheese burst base, spicy peri-peri sauce, smoked gouda, pickled jalapeños, bell peppers & red onions.',
      price: 499,
      image: '🌶️',
      base: 'Cheese Burst',
      sauce: 'Spicy Peri-Peri Sauce',
      cheese: 'Smoked Dutch Gouda',
      veggies: ['Pickled Mexican Jalapeños', 'Crisp Bell Peppers (Tricolor)', 'Caramelized Red Onions'],
      badge: 'Spicy 🔥'
    },
    {
      id: 'sig_3',
      name: 'Truffle & Mushroom Alfredo',
      description: 'Thin crust, rich creamy garlic alfredo, aged parmesan, button mushrooms & caramelized onions.',
      price: 459,
      image: '🍄',
      base: 'Thin Crust',
      sauce: 'Creamy Garlic Alfredo',
      cheese: 'Aged Parmesan Shavings',
      veggies: ['Button Mushrooms', 'Caramelized Red Onions'],
      badge: 'Chef Choice'
    },
    {
      id: 'sig_4',
      name: 'Pesto Garden Harvest (Vegan)',
      description: 'Gluten-free artisan base, fresh basil pesto, plant-based vegan cheese, sweet corn, bell peppers, spinach.',
      price: 489,
      image: '🌿',
      base: 'Gluten-Free Artisan Base',
      sauce: 'Fresh Basil Pesto Genovese',
      cheese: 'Organic Plant-Based Vegan Cheese',
      veggies: ['Sweet Golden Corn', 'Crisp Bell Peppers (Tricolor)', 'Organic Baby Spinach'],
      badge: 'Vegan & Gluten-Free'
    }
  ],
  orders: [
    {
      id: 'ORD-8921',
      userId: 'user_1',
      customerName: 'Rohit Bhagat',
      customerEmail: 'rohit@example.com',
      deliveryAddress: 'Kathmandu, Nepal / Delivery Hub 4',
      items: [
        {
          name: 'Margherita Royale (Signature)',
          type: 'signature',
          base: 'Hand Tossed Classic',
          sauce: 'Classic Italian Marinara',
          cheese: '100% Whole Milk Mozzarella',
          veggies: ['Sun-Dried Tomatoes', 'Organic Baby Spinach'],
          price: 349,
          quantity: 1
        }
      ],
      subtotal: 349,
      tax: 17.45,
      deliveryFee: 40,
      totalAmount: 406.45,
      paymentId: 'pay_test_89219382',
      paymentStatus: 'PAID (Razorpay Test Mode)',
      status: 'In Kitchen', // 'Order Received' -> 'In Kitchen' -> 'Sent to Delivery' -> 'Delivered'
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 4).toISOString()
    }
  ],
  notifications: [
    {
      id: 'notif_1',
      type: 'LOW_STOCK',
      item: 'Gluten-Free Artisan Base',
      category: 'bases',
      currentStock: 18,
      threshold: 20,
      sentTo: 'admin@pizzanow.com',
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString()
    },
    {
      id: 'notif_2',
      type: 'LOW_STOCK',
      item: 'Fresh Basil Pesto Genovese',
      category: 'sauces',
      currentStock: 15,
      threshold: 20,
      sentTo: 'admin@pizzanow.com',
      timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString()
    }
  ],
  resetTokens: []
};

// Load or initialize DB
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
      return initialData;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading database file, reinitializing with seed data:', err);
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = {
  readDb,
  writeDb
};
