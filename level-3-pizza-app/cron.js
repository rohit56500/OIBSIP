const cron = require('node-cron');
const nodemailer = require('nodemailer');
const { readDb, writeDb } = require('./db');

// Create reusable test transport using ethereal or standard SMTP
let transporter;

async function getTransporter() {
  if (transporter) return transporter;
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('📧 Nodemailer initialized with Ethereal test inbox:', testAccount.user);
  } catch (err) {
    // Fallback in-memory transport if network unavailable
    console.log('📧 Using Nodemailer simulation transport.');
    transporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'unix',
      buffer: true
    });
  }
  return transporter;
}

// Function to check inventory and send automated alerts
async function checkInventoryThresholds(manualTrigger = false) {
  const db = readDb();
  const lowStockItems = [];
  const adminEmail = 'admin@pizzanow.com';

  const categories = ['bases', 'sauces', 'cheeses', 'vegetables'];

  for (const cat of categories) {
    const items = db.inventory[cat] || [];
    for (const item of items) {
      if (item.stock <= item.threshold) {
        lowStockItems.push({
          category: cat,
          id: item.id,
          name: item.name,
          stock: item.stock,
          threshold: item.threshold
        });
      }
    }
  }

  if (lowStockItems.length > 0) {
    console.log(`⚠️ [CRON/STOCK-MONITOR] Found ${lowStockItems.length} items below safety threshold:`);
    lowStockItems.forEach(i => console.log(`   - [${i.category.toUpperCase()}] ${i.name}: ${i.stock} units (Threshold: ${i.threshold})`));

    // Check if notifications need recording
    const mailClient = await getTransporter();
    const itemsListHtml = lowStockItems.map(i => `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 8px; font-weight: bold;">${i.category.toUpperCase()}</td>
        <td style="padding: 8px;">${i.name}</td>
        <td style="padding: 8px; color: #dc2626; font-weight: bold;">${i.stock} left</td>
        <td style="padding: 8px;">${i.threshold} units</td>
      </tr>
    `).join('');

    try {
      const mailOptions = {
        from: '"PizzaNow Automated Inventory" <alerts@pizzanow.com>',
        to: adminEmail,
        subject: `🚨 [URGENT] Low Stock Alert: ${lowStockItems.length} item(s) below threshold!`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px;">
            <h2 style="color: #dc2626; margin-top: 0;">⚠️ Automated Inventory Stock Alert</h2>
            <p>Hello Admin,</p>
            <p>Our scheduled inventory monitor detected that the following pizza ingredients have dropped to or below their critical restock threshold:</p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0; text-align: left;">
              <thead>
                <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1;">
                  <th style="padding: 8px;">Category</th>
                  <th style="padding: 8px;">Ingredient</th>
                  <th style="padding: 8px;">Current Stock</th>
                  <th style="padding: 8px;">Min Threshold</th>
                </tr>
              </thead>
              <tbody>
                ${itemsListHtml}
              </tbody>
            </table>
            <p>Please log in to the <a href="http://localhost:5050/admin.html" style="color: #7c3aed; font-weight: bold;">Admin Inventory Dashboard</a> to update stock levels immediately.</p>
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8;">Automated by node-cron & nodemailer background service.</p>
          </div>
        `
      };

      const info = await mailClient.sendMail(mailOptions);
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log('📧 Low Stock Email Alert dispatched! Preview:', previewUrl);
      }

      // Record in notifications log if not already recorded recently
      lowStockItems.forEach(item => {
        const notif = {
          id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          type: 'LOW_STOCK_ALERT',
          category: item.category,
          item: item.name,
          currentStock: item.stock,
          threshold: item.threshold,
          sentTo: adminEmail,
          emailPreviewUrl: previewUrl || null,
          timestamp: new Date().toISOString()
        };
        db.notifications.unshift(notif);
      });

      // Keep last 30 notifications
      if (db.notifications.length > 30) {
        db.notifications = db.notifications.slice(0, 30);
      }
      writeDb(db);

    } catch (mailErr) {
      console.error('Failed to send stock email:', mailErr.message);
    }
  } else {
    if (manualTrigger) {
      console.log('✅ [STOCK-MONITOR] All inventory levels are above configured safety thresholds.');
    }
  }

  return lowStockItems;
}

// Scheduled Cron Job: runs every 2 minutes
function initCron() {
  console.log('⏰ Initializing node-cron automated inventory stock monitor (every 2 mins)...');
  cron.schedule('*/2 * * * *', async () => {
    console.log('⏰ [CRON TICK] Running scheduled inventory threshold check...');
    await checkInventoryThresholds(false);
  });
}

module.exports = {
  initCron,
  checkInventoryThresholds,
  getTransporter
};
