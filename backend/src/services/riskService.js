import { Customer } from '../models/Customer.js';

export const riskService = {
  async checkRisk(userId, phone) {
    // Clean phone number
    const cleanPhone = phone.replace(/[^\d]/g, '');
    
    // Get risk analysis
    const analysis = await Customer.getRiskAnalysis(userId, cleanPhone);
    
    // Add color coding
    const colors = {
      high: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300', icon: '🔴' },
      medium: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300', icon: '🟡' },
      low: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300', icon: '🟢' },
      new: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300', icon: '🔵' }
    };

    return {
      ...analysis,
      ui: colors[analysis.riskLevel] || colors.new,
      phone: cleanPhone
    };
  },

  async bulkCheckRisk(userId, phones) {
    const results = [];
    for (const phone of phones) {
      try {
        const result = await this.checkRisk(userId, phone);
        results.push(result);
      } catch (error) {
        results.push({ phone, error: error.message });
      }
    }
    return results;
  }
};