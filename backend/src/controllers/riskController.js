import { riskService } from '../services/riskService.js';

export const checkRisk = async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number required' });
    }
    
    const result = await riskService.checkRisk(req.user.id, phone);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const bulkCheckRisk = async (req, res, next) => {
  try {
    const { phones } = req.body;
    if (!phones || !Array.isArray(phones)) {
      return res.status(400).json({ success: false, message: 'Phones array required' });
    }
    
    const results = await riskService.bulkCheckRisk(req.user.id, phones);
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};