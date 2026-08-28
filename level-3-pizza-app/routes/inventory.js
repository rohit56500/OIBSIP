const express = require('express');
const router = express.Router();
const { readDb, writeDb } = require('../db');
const { requireAdmin } = require('./auth');
const { checkInventoryThresholds } = require('../cron');

// ─── GET INVENTORY (Public for Builder / Admin) ───────────────────────────────
router.get('/', (req, res) => {
  const db = readDb();
  return res.json({
    success: true,
    inventory: db.inventory,
    signaturePizzas: db.signaturePizzas
  });
});

// ─── UPDATE INVENTORY ITEM (Admin only) ────────────────────────────────────────
router.put('/:category/:id', requireAdmin, async (req, res) => {
  try {
    const { category, id } = req.params;
    const { stock, threshold, delta } = req.body;

    const db = readDb();
    if (!db.inventory[category]) {
      return res.status(400).json({ success: false, message: 'Invalid category specified.' });
    }

    const item = db.inventory[category].find(i => i.id === id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found in inventory.' });
    }

    if (typeof stock === 'number') {
      item.stock = Math.max(0, stock);
    } else if (typeof delta === 'number') {
      item.stock = Math.max(0, item.stock + delta);
    }

    if (typeof threshold === 'number') {
      item.threshold = Math.max(1, threshold);
    }

    writeDb(db);

    // Check if updated item triggers or clears low stock
    await checkInventoryThresholds(true);

    return res.json({
      success: true,
      message: `Updated ${item.name} inventory successfully.`,
      item
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update inventory.' });
  }
});

// ─── TRIGGER INVENTORY SCAN (Admin only) ──────────────────────────────────────
router.post('/trigger-check', requireAdmin, async (req, res) => {
  try {
    const lowStock = await checkInventoryThresholds(true);
    return res.json({
      success: true,
      message: `Inventory scanned. ${lowStock.length} items below safety threshold.`,
      lowStock
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error scanning inventory.' });
  }
});

// ─── GET NOTIFICATION ALERTS LOG (Admin only) ─────────────────────────────────
router.get('/notifications', requireAdmin, (req, res) => {
  const db = readDb();
  return res.json({
    success: true,
    notifications: db.notifications || []
  });
});

module.exports = router;
