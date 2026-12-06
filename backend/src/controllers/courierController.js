import courierService from "../services/courierService.js";
import { Parcel } from "../models/Parcel.js";
import pool from "../config/db.js";

export const syncCouriers = async (req, res, next) => {
  try {
    const results = await courierService.syncAllCouriers(req.user.id);
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (req, res, next) => {
  try {
    const filters = {
      status: req.query.status,
      courier: req.query.courier,
      codStatus: req.query.cod_status,
      dateFrom: req.query.date_from,
      dateTo: req.query.date_to,
      search: req.query.search
    };
    
    const data = await Parcel.getDashboardData(req.user.id, filters);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getUnpaidCOD = async (req, res, next) => {
  try {
    const data = await Parcel.getDashboardData(req.user.id, { codStatus: "unpaid" });
    res.status(200).json({ success: true, data: data.unpaidCustomers });
  } catch (error) {
    next(error);
  }
};

export const getSyncLogs = async (req, res, next) => {
  try {
    const [logs] = await pool.execute(
      "SELECT * FROM sync_logs WHERE user_id = ? ORDER BY started_at DESC LIMIT 50",
      [req.user.id]
    );
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};
