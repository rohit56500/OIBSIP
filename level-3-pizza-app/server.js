const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const { initCron } = require('./cron');
const { router: authRouter } = require('./routes/auth');
const inventoryRouter = require('./routes/inventory');
const ordersRouter = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 5050;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/orders', ordersRouter);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'PizzaNow Full-Stack Platform',
    timestamp: new Date().toISOString()
  });
});

// Start scheduled low-stock inventory cron job
initCron();

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🍕 PizzaNow Full-Stack Server Running on Port ${PORT}`);
  console.log(`🌐 User App:  http://localhost:${PORT}`);
  console.log(`🛡️ Admin App: http://localhost:${PORT}/admin.html`);
  console.log(`=======================================================`);
});
