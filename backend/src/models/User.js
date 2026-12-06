import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

export const User = {
  async create({ name, email, password, company_name }) {
    const password_hash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password_hash, company_name) VALUES (?, ?, ?, ?)`,
      [name, email, password_hash, company_name]
    );
    return result.insertId;
  },

  async findByEmail(email) {
    const [rows] = await pool.execute(
      `SELECT * FROM users WHERE email = ?`,
      [email]
    );
    return rows[0];
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT id, name, email, company_name, created_at FROM users WHERE id = ?`,
      [id]
    );
    return rows[0];
  },

  async comparePassword(candidatePassword, hash) {
    return bcrypt.compare(candidatePassword, hash);
  },

  async updateCourierCredentials(userId, courierName, credentials) {
    const fields = Object.keys(credentials).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(credentials), userId, courierName];
    
    await pool.execute(
      `INSERT INTO courier_credentials (user_id, courier_name, ${Object.keys(credentials).join(', ')}) 
       VALUES (?, ?, ${Object.keys(credentials).map(() => '?').join(', ')})
       ON DUPLICATE KEY UPDATE ${fields}`,
      [userId, courierName, ...Object.values(credentials), ...Object.values(credentials)]
    );
  },

  async getCourierCredentials(userId) {
    const [rows] = await pool.execute(
      `SELECT * FROM courier_credentials WHERE user_id = ? AND is_active = TRUE`,
      [userId]
    );
    return rows;
  }
};