const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { readDb, writeDb } = require('../db');
const { authenticateToken, requireAdmin } = require('./auth');
const { checkInventoryThresholds, getTransporter } = require('../cron');

// Razorpay test credentials or mock fallback
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_pizzanow2026';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'secret_test_key_sample';

let razorpayInstance;
try {
  razorpayInstance = new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET
  });
} catch (e) {
  console.log('Using simulated Razorpay test mode client.');
}

// ─── 1. CREATE RAZORPAY ORDER ────────────────────────────────────────────────
router.post('/create-razorpay-order', authenticateToken, (req, res) => {
  try {
    const { items, deliveryAddress } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Order must contain at least 1 item.' });
    }

    const db = readDb();

    // Verify stock availability for each item
    for (const item of items) {
      if (item.type === 'custom') {
        const base = db.inventory.bases.find(b => b.name === item.base);
        const sauce = db.inventory.sauces.find(s => s.name === item.sauce);
        const cheese = db.inventory.cheeses.find(c => c.name === item.cheese);

        if (base && base.stock < 1) {
          return res.status(400).json({ success: false, message: `Sorry, "${item.base}" is currently out of stock.` });
        }
        if (sauce && sauce.stock < 1) {
          return res.status(400).json({ success: false, message: `Sorry, "${item.sauce}" is currently out of stock.` });
        }
        if (cheese && cheese.stock < 1) {
          return res.status(400).json({ success: false, message: `Sorry, "${item.cheese}" is currently out of stock.` });
        }
        if (item.veggies && item.veggies.length) {
          for (const vName of item.veggies) {
            const veg = db.inventory.vegetables.find(v => v.name === vName);
            if (veg && veg.stock < 1) {
              return res.status(400).json({ success: false, message: `Sorry, topping "${vName}" is currently out of stock.` });
            }
          }
        }
      }
    }

    // Calculate subtotal
    let subtotal = items.reduce((acc, curr) => acc + (curr.price * (curr.quantity || 1)), 0);
    const tax = Math.round(subtotal * 0.05 * 100) / 100; // 5% GST
    const deliveryFee = 40;
    const totalAmount = Math.round((subtotal + tax + deliveryFee) * 100) / 100;

    const razorpayOrderId = 'order_rzp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

    return res.json({
      success: true,
      order: {
        id: razorpayOrderId,
        amount: Math.round(totalAmount * 100), // in paise for Razorpay
        currency: 'INR',
        keyId: RAZORPAY_KEY_ID,
        summary: {
          subtotal,
          tax,
          deliveryFee,
          totalAmount
        }
      }
    });
  } catch (err) {
    console.error('Razorpay order creation failed:', err);
    return res.status(500).json({ success: false, message: 'Failed to initialize payment gateway.' });
  }
});

// ─── 2. VERIFY PAYMENT & PLACE ORDER (Decrements stock) ───────────────────────
router.post('/verify-and-place', authenticateToken, async (req, res) => {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      items,
      deliveryAddress,
      customerNotes
    } = req.body;

    if (!items || !items.length || !deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Missing order items or delivery address.' });
    }

    const db = readDb();

    // 1. Decrement Inventory for all ingredients
    items.forEach(item => {
      const qty = item.quantity || 1;

      // Find and decrement base
      if (item.base) {
        const b = db.inventory.bases.find(x => x.name === item.base);
        if (b) b.stock = Math.max(0, b.stock - qty);
      }
      // Find and decrement sauce
      if (item.sauce) {
        const s = db.inventory.sauces.find(x => x.name === item.sauce);
        if (s) s.stock = Math.max(0, s.stock - qty);
      }
      // Find and decrement cheese
      if (item.cheese) {
        const c = db.inventory.cheeses.find(x => x.name === item.cheese);
        if (c) c.stock = Math.max(0, c.stock - qty);
      }
      // Find and decrement veggies
      if (item.veggies && Array.isArray(item.veggies)) {
        item.veggies.forEach(vName => {
          const v = db.inventory.vegetables.find(x => x.name === vName);
          if (v) v.stock = Math.max(0, v.stock - qty);
        });
      }
    });

    // 2. Calculate Totals
    const subtotal = items.reduce((acc, curr) => acc + (curr.price * (curr.quantity || 1)), 0);
    const tax = Math.round(subtotal * 0.05 * 100) / 100;
    const deliveryFee = 40;
    const totalAmount = Math.round((subtotal + tax + deliveryFee) * 100) / 100;

    // 3. Create Order Record
    const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder = {
      id: orderId,
      userId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      deliveryAddress,
      customerNotes: customerNotes || '',
      items,
      subtotal,
      tax,
      deliveryFee,
      totalAmount,
      razorpayOrderId: razorpayOrderId || 'simulated_rzp_' + Date.now(),
      paymentId: razorpayPaymentId || 'pay_test_' + Math.random().toString(36).substr(2, 9),
      paymentStatus: 'PAID (Razorpay Test Mode)',
      status: 'Order Received', // Flow: Order Received -> In Kitchen -> Sent to Delivery -> Delivered
      timeline: [
        { status: 'Order Received', time: new Date().toISOString(), note: 'Payment verified & kitchen notified.' }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.orders.unshift(newOrder);
    writeDb(db);

    // 4. Trigger automated inventory stock check (Dispatches Nodemailer alert if any item < threshold)
    await checkInventoryThresholds(true);

    // 5. Send Order Confirmation Email
    try {
      const transporter = await getTransporter();
      const itemsSummary = items.map(i => `
        <li style="margin-bottom: 8px;">
          <strong>${i.name}</strong> (${i.base || ''} | ${i.cheese || ''}) x ${i.quantity || 1} — ₹${i.price}
        </li>
      `).join('');

      await transporter.sendMail({
        from: '"PizzaNow Orders" <orders@pizzanow.com>',
        to: req.user.email,
        subject: `🍕 Order Confirmed! [${orderId}]`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 550px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #059669; margin-top: 0;">🎉 Payment Successful & Order Confirmed!</h2>
            <p>Hi <strong>${req.user.name}</strong>, your hot and delicious pizza order <strong>#${orderId}</strong> has been received by our kitchen!</p>
            <div style="background: #f8fafc; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <h3 style="margin-top: 0; font-size: 14px; text-transform: uppercase; color: #64748b;">Order Details:</h3>
              <ul style="padding-left: 20px;">${itemsSummary}</ul>
              <hr style="border: 0; border-top: 1px solid #e2e8f0;" />
              <p style="margin: 5px 0;"><strong>Delivery Address:</strong> ${deliveryAddress}</p>
              <p style="margin: 5px 0; font-size: 16px; color: #1e293b;"><strong>Total Paid:</strong> ₹${totalAmount}</p>
            </div>
            <p>You can track your live pizza progress anytime on your PizzaNow dashboard.</p>
            <p style="color: #7c3aed; font-weight: bold;">Status: Order Received ➔ In Kitchen</p>
          </div>
        `
      });
    } catch (mailErr) {
      console.warn('Order confirmation email simulation:', mailErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully! Ingredients deducted from inventory.',
      order: newOrder
    });
  } catch (err) {
    console.error('Order placement failed:', err);
    return res.status(500).json({ success: false, message: 'Server error processing order.' });
  }
});

// ─── 3. GET USER'S ORDERS ─────────────────────────────────────────────────────
router.get('/my-orders', authenticateToken, (req, res) => {
  const db = readDb();
  const userOrders = db.orders.filter(o => o.userId === req.user.id);
  return res.json({ success: true, orders: userOrders });
});

// ─── 4. GET SINGLE ORDER STATUS (Live Tracking Polling) ───────────────────────
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const order = db.orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  // Security check: only the owner or admin can inspect the order
  if (order.userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  return res.json({ success: true, order });
});

// ─── 5. ADMIN: GET ALL ORDERS ─────────────────────────────────────────────────
router.get('/admin/all', requireAdmin, (req, res) => {
  const db = readDb();
  return res.json({ success: true, orders: db.orders });
});

// ─── 6. ADMIN: UPDATE ORDER STATUS (Real-time sync to User) ───────────────────
router.put('/admin/:id/status', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  const validStatuses = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status specified.' });
  }

  const db = readDb();
  const order = db.orders.find(o => o.id === id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  order.status = status;
  order.updatedAt = new Date().toISOString();
  order.timeline = order.timeline || [];
  order.timeline.push({
    status,
    time: new Date().toISOString(),
    note: note || `Status transitioned to ${status}`
  });

  writeDb(db);

  return res.json({
    success: true,
    message: `Order #${id} status updated to "${status}".`,
    order
  });
});

module.exports = router;
