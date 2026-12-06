import pool from '../config/db.js';

export const Customer = {
  async findByPhone(userId, phone) {
    const [rows] = await pool.execute(
      `SELECT * FROM customers WHERE user_id = ? AND phone = ?`,
      [userId, phone]
    );
    return rows[0];
  },

  async getRiskAnalysis(userId, phone) {
    const customer = await this.findByPhone(userId, phone);
    
    if (!customer) {
      return {
        exists: false,
        message: 'New Customer – No History',
        riskLevel: 'new',
        returnRate: 0,
        stats: { totalOrders: 0, delivered: 0, returned: 0 }
      };
    }

    let riskLevel = customer.risk_level;
    let message = '';
    
    switch (riskLevel) {
      case 'high':
        message = `Danger. Do not send, or ask for advance payment first. The rate is shown (${customer.return_rate}%).`;
        break;
      case 'medium':
        message = `Be careful. Confirm the order by phone before sending. The rate is shown (${customer.return_rate}%).`;
        break;
      case 'low':
        message = 'Safe to send the parcel.';
        break;
      default:
        message = 'New Customer – No History';
    }

    return {
      exists: true,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        address: customer.address
      },
      stats: {
        totalOrders: customer.total_orders,
        delivered: customer.total_delivered,
        returned: customer.total_returned
      },
      returnRate: parseFloat(customer.return_rate),
      riskLevel,
      message
    };
  },

  async updateRiskFromParcels(userId, phone) {
    // Recalculate from parcels table
    const [parcels] = await pool.execute(
      `SELECT status FROM parcels WHERE user_id = ? AND customer_phone = ?`,
      [userId, phone]
    );

    const totalOrders = parcels.length;
    const totalDelivered = parcels.filter(p => p.status === 'delivered').length;
    const totalReturned = parcels.filter(p => p.status === 'returned').length;
    const returnRate = totalOrders > 0 ? ((totalReturned / totalOrders) * 100).toFixed(2) : 0;

    let riskLevel = 'new';
    if (returnRate > 40) riskLevel = 'high';
    else if (returnRate >= 25) riskLevel = 'medium';
    else if (totalOrders > 0) riskLevel = 'low';

    await pool.execute(
      `UPDATE customers SET total_orders = ?, total_delivered = ?, total_returned = ?, return_rate = ?, risk_level = ?, last_checked_at = CURRENT_TIMESTAMP WHERE user_id = ? AND phone = ?`,
      [totalOrders, totalDelivered, totalReturned, returnRate, riskLevel, userId, phone]
    );

    return { totalOrders, totalDelivered, totalReturned, returnRate, riskLevel };
  }
};