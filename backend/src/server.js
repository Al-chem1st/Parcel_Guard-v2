import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import pool from './config/db.js';
import cron from 'node-cron';
import courierService from './services/courierService.js';
import { User } from './models/User.js';

const PORT = process.env.PORT || 5000;

// Auto-sync cron job
if (process.env.SYNC_CRON_SCHEDULE) {
  cron.schedule(process.env.SYNC_CRON_SCHEDULE, async () => {
    console.log('🔄 Running scheduled courier sync...');
    try {
      const [users] = await pool.execute('SELECT id FROM users');
      for (const user of users) {
        try {
          await courierService.syncAllCouriers(user.id);
        } catch (err) {
          console.error(`Sync failed for user ${user.id}:`, err.message);
        }
      }
      console.log('✅ Scheduled sync completed');
    } catch (err) {
      console.error('❌ Scheduled sync error:', err.message);
    }
  });
  console.log(`⏰ Cron job scheduled: ${process.env.SYNC_CRON_SCHEDULE}`);
}

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(async () => {
    await pool.end();
    console.log('Database pool closed');
    process.exit(0);
  });
});