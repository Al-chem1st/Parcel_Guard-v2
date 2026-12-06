import axios from 'axios';
import { courierConfig, STATUS_MAP, COD_STATUS_MAP } from '../config/courierConfig.js';
import pool from '../config/db.js';

class CourierService {
  // ========== PATHAO ==========
  async getPathaoToken(credentials) {
    try {
      const response = await axios.post(`${courierConfig.pathao.baseURL}${courierConfig.pathao.authEndpoint}`, {
        grant_type: 'password',
        client_id: credentials.client_id || courierConfig.pathao.clientId,
        client_secret: credentials.client_secret || courierConfig.pathao.clientSecret,
        username: credentials.username || courierConfig.pathao.username,
        password: credentials.password || courierConfig.pathao.password
      });
      return response.data.access_token;
    } catch (error) {
      throw new Error(`Pathao Auth Failed: ${error.message}`);
    }
  }

  async fetchPathaoOrders(credentials, token) {
    try {
      const response = await axios.get(`${courierConfig.pathao.baseURL}${courierConfig.pathao.ordersEndpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit: 1000, status: 'all' }
      });
      return response.data.data || response.data;
    } catch (error) {
      throw new Error(`Pathao Fetch Failed: ${error.message}`);
    }
  }

  normalizePathaoOrder(order) {
    return {
      courier_name: 'pathao',
      courier_order_id: order.id?.toString() || order.order_id?.toString(),
      tracking_code: order.tracking_code || order.consignment_id,
      customer_phone: order.recipient_phone || order.recipient_mobile,
      customer_name: order.recipient_name,
      customer_address: `${order.recipient_address || ''}, ${order.recipient_city || ''}, ${order.recipient_zone || ''}`.trim(),
      status: STATUS_MAP.pathao[order.current_status?.toLowerCase()] || 'pending',
      cod_amount: parseFloat(order.cod_amount || order.collectable_amount || 0),
      cod_status: COD_STATUS_MAP.pathao[order.cod_status?.toLowerCase()] || 'unpaid',
      collected_at: order.picked_up_at ? new Date(order.picked_up_at) : null,
      delivered_at: order.delivered_at ? new Date(order.delivered_at) : null,
      returned_at: order.returned_at ? new Date(order.returned_at) : null,
      raw_data: order
    };
  }

  // ========== STEADFAST ==========
  async fetchSteadfastOrders(credentials) {
    try {
      const response = await axios.get(`${courierConfig.steadfast.baseURL}${courierConfig.steadfast.ordersEndpoint}`, {
        headers: {
          'Api-Key': credentials.api_key || courierConfig.steadfast.apiKey,
          'Secret': credentials.secret || courierConfig.steadfast.secret
        },
        params: { limit: 1000 }
      });
      return response.data.data || response.data;
    } catch (error) {
      throw new Error(`Steadfast Fetch Failed: ${error.message}`);
    }
  }

  normalizeSteadfastOrder(order) {
    return {
      courier_name: 'steadfast',
      courier_order_id: order.order_id?.toString() || order.id?.toString(),
      tracking_code: order.tracking_code || order.consignment_id,
      customer_phone: order.recipient_phone || order.phone,
      customer_name: order.recipient_name,
      customer_address: `${order.recipient_address || ''}, ${order.recipient_city || ''}`.trim(),
      status: STATUS_MAP.steadfast[order.status] || 'pending',
      cod_amount: parseFloat(order.cod_amount || order.collectable_amount || 0),
      cod_status: COD_STATUS_MAP.steadfast[order.payment_status] || 'unpaid',
      collected_at: order.pickup_time ? new Date(order.pickup_time) : null,
      delivered_at: order.delivered_time ? new Date(order.delivered_time) : null,
      returned_at: order.return_time ? new Date(order.return_time) : null,
      raw_data: order
    };
  }

  // ========== REDX ==========
  async fetchRedxOrders(credentials) {
    try {
      const response = await axios.get(`${courierConfig.redx.baseURL}${courierConfig.redx.ordersEndpoint}`, {
        headers: {
          'Authorization': `Bearer ${credentials.api_key || courierConfig.redx.apiKey}`,
          'Secret': credentials.secret || courierConfig.redx.secret
        },
        params: { limit: 1000 }
      });
      return response.data.data || response.data;
    } catch (error) {
      throw new Error(`RedX Fetch Failed: ${error.message}`);
    }
  }

  normalizeRedxOrder(order) {
    return {
      courier_name: 'redx',
      courier_order_id: order.order_id?.toString() || order.id?.toString(),
      tracking_code: order.tracking_code || order.consignment_id,
      customer_phone: order.recipient_phone || order.phone,
      customer_name: order.recipient_name,
      customer_address: `${order.recipient_address || ''}, ${order.recipient_city || ''}`.trim(),
      status: STATUS_MAP.redx[order.status] || 'pending',
      cod_amount: parseFloat(order.cod_amount || order.collectable_amount || 0),
      cod_status: COD_STATUS_MAP.redx[order.payment_status] || 'unpaid',
      collected_at: order.pickup_time ? new Date(order.pickup_time) : null,
      delivered_at: order.delivered_time ? new Date(order.delivered_time) : null,
      returned_at: order.return_time ? new Date(order.return_time) : null,
      raw_data: order
    };
  }

  // ========== MAIN SYNC FUNCTION ==========
  async syncCourier(userId, courierName, credentials) {
    let orders = [];
    let token = null;

    switch (courierName) {
      case 'pathao':
        token = await this.getPathaoToken(credentials);
        const pathaoOrders = await this.fetchPathaoOrders(credentials, token);
        orders = pathaoOrders.map(o => this.normalizePathaoOrder(o));
        break;
      case 'steadfast':
        const steadfastOrders = await this.fetchSteadfastOrders(credentials);
        orders = steadfastOrders.map(o => this.normalizeSteadfastOrder(o));
        break;
      case 'redx':
        const redxOrders = await this.fetchRedxOrders(credentials);
        orders = redxOrders.map(o => this.normalizeRedxOrder(o));
        break;
      default:
        throw new Error(`Unknown courier: ${courierName}`);
    }

    // Filter valid orders (must have phone)
    const validOrders = orders.filter(o => o.customer_phone);
    
    // Import to database
    const { Parcel } = await import('../models/Parcel.js');
    await Parcel.upsertMany(userId, validOrders);

    // Update sync log
    await pool.execute(
      `INSERT INTO sync_logs (user_id, courier_name, status, parcels_synced, completed_at) VALUES (?, ?, 'success', ?, CURRENT_TIMESTAMP)`,
      [userId, courierName, validOrders.length]
    );

    return { synced: validOrders.length, total: orders.length };
  }

  async syncAllCouriers(userId) {
    const { User } = await import('../models/User.js');
    const credentials = await User.getCourierCredentials(userId);
    
    const results = {};
    for (const cred of credentials) {
      try {
        results[cred.courier_name] = await this.syncCourier(userId, cred.courier_name, cred);
      } catch (error) {
        results[cred.courier_name] = { error: error.message };
        await pool.execute(
          `INSERT INTO sync_logs (user_id, courier_name, status, error_message, completed_at) VALUES (?, ?, 'failed', ?, CURRENT_TIMESTAMP)`,
          [userId, cred.courier_name, error.message]
        );
      }
    }
    return results;
  }
}

export default new CourierService();