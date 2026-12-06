import pool from '../config/db.js';

export const Parcel = {
  async upsertMany(userId, parcels) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      for (const parcel of parcels) {
        await connection.execute(
          `INSERT INTO parcels 
           (user_id, courier_name, courier_order_id, tracking_code, customer_phone, customer_name, 
            customer_address, status, cod_amount, cod_status, collected_at, delivered_at, returned_at, raw_data)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
           tracking_code = VALUES(tracking_code),
           customer_name = VALUES(customer_name),
           customer_address = VALUES(customer_address),
           status = VALUES(status),
           cod_amount = VALUES(cod_amount),
           cod_status = VALUES(cod_status),
           collected_at = VALUES(collected_at),
           delivered_at = VALUES(delivered_at),
           returned_at = VALUES(returned_at),
           raw_data = VALUES(raw_data),
           updated_at = CURRENT_TIMESTAMP`,
          [
            userId,
            parcel.courier_name,
            parcel.courier_order_id,
            parcel.tracking_code,
            parcel.customer_phone,
            parcel.customer_name,
            parcel.customer_address,
            parcel.status,
            parcel.cod_amount,
            parcel.cod_status,
            parcel.collected_at,
            parcel.delivered_at,
            parcel.returned_at,
            JSON.stringify(parcel.raw_data)
          ]
        );

        // Update customer stats
        await this.updateCustomerStats(connection, userId, parcel);
      }
      
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async updateCustomerStats(connection, userId, parcel) {
    // Check if customer exists
    const [customerRows] = await connection.execute(
      `SELECT id, total_orders, total_delivered, total_returned FROM customers WHERE user_id = ? AND phone = ?`,
      [userId, parcel.customer_phone]
    );

    let customerId;
    if (customerRows.length > 0) {
      customerId = customerRows[0].id;
      // Update stats based on status
      let totalOrders = customerRows[0].total_orders + 1;
      let totalDelivered = customerRows[0].total_delivered;
      let totalReturned = customerRows[0].total_returned;

      if (parcel.status === 'delivered') totalDelivered++;
      if (parcel.status === 'returned') totalReturned++;

      const returnRate = totalOrders > 0 ? ((totalReturned / totalOrders) * 100).toFixed(2) : 0;
      let riskLevel = 'new';
      if (returnRate > 40) riskLevel = 'high';
      else if (returnRate >= 25) riskLevel = 'medium';
      else if (totalOrders > 0) riskLevel = 'low';

      await connection.execute(
        `UPDATE customers SET total_orders = ?, total_delivered = ?, total_returned = ?, 
         return_rate = ?, risk_level = ?, last_checked_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [totalOrders, totalDelivered, totalReturned, returnRate, riskLevel, customerId]
      );
    } else {
      // New customer
      const totalOrders = 1;
      let totalDelivered = 0, totalReturned = 0;
      if (parcel.status === 'delivered') totalDelivered = 1;
      if (parcel.status === 'returned') totalReturned = 1;
      
      const returnRate = ((totalReturned / totalOrders) * 100).toFixed(2);
      let riskLevel = 'new';
      if (returnRate > 40) riskLevel = 'high';
      else if (returnRate >= 25) riskLevel = 'medium';
      else riskLevel = 'low';

      const [result] = await connection.execute(
        `INSERT INTO customers (user_id, phone, name, address, total_orders, total_delivered, total_returned, return_rate, risk_level, last_checked_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [userId, parcel.customer_phone, parcel.customer_name, parcel.customer_address, totalOrders, totalDelivered, totalReturned, returnRate, riskLevel]
      );
      customerId = result.insertId;
    }

    // Log return history if returned
    if (parcel.status === 'returned') {
      await connection.execute(
        `INSERT INTO return_history (user_id, customer_id, parcel_id, return_reason) VALUES (?, ?, ?, ?)`,
        [userId, customerId, parcel.courier_order_id, parcel.raw_data?.return_reason || 'Returned by courier']
      );
    }

    return customerId;
  },

  async getDashboardData(userId, filters = {}) {
    let whereClause = 'WHERE p.user_id = ?';
    const params = [userId];

    if (filters.status) {
      whereClause += ' AND p.status = ?';
      params.push(filters.status);
    }
    if (filters.courier) {
      whereClause += ' AND p.courier_name = ?';
      params.push(filters.courier);
    }
    if (filters.codStatus) {
      whereClause += ' AND p.cod_status = ?';
      params.push(filters.codStatus);
    }
    if (filters.dateFrom) {
      whereClause += ' AND p.created_at >= ?';
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      whereClause += ' AND p.created_at <= ?';
      params.push(filters.dateTo);
    }
    if (filters.search) {
      whereClause += ' AND (p.courier_order_id LIKE ? OR p.tracking_code LIKE ? OR p.customer_phone LIKE ? OR p.customer_name LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    // Main parcels
    const [parcels] = await pool.execute(
      `SELECT p.*, c.risk_level as customer_risk_level 
       FROM parcels p
       LEFT JOIN customers c ON p.user_id = c.user_id AND p.customer_phone = c.phone
       ${whereClause}
       ORDER BY p.created_at DESC
       LIMIT 1000`,
      params
    );

    // Summary stats
    const [stats] = await pool.execute(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
         SUM(CASE WHEN status = 'on_the_way' THEN 1 ELSE 0 END) as on_the_way,
         SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered,
         SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) as returned,
         SUM(CASE WHEN cod_status = 'paid' THEN 1 ELSE 0 END) as cod_paid,
         SUM(CASE WHEN cod_status = 'unpaid' THEN 1 ELSE 0 END) as cod_unpaid,
         SUM(CASE WHEN cod_status = 'unpaid' THEN cod_amount ELSE 0 END) as cod_pending_amount
       FROM parcels WHERE user_id = ?`,
      [userId]
    );

    // Unpaid COD customers
    const [unpaidCustomers] = await pool.execute(
      `SELECT customer_phone, customer_name, SUM(cod_amount) as total_cod, COUNT(*) as parcel_count
       FROM parcels WHERE user_id = ? AND cod_status = 'unpaid'
       GROUP BY customer_phone, customer_name
       ORDER BY total_cod DESC`,
      [userId]
    );

    return { parcels, stats: stats[0], unpaidCustomers };
  }
};
