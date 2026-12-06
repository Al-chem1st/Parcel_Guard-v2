import { useState } from 'react'
import { Search, Phone, Users, TrendingUp, AlertCircle, CheckCircle, Info, History } from 'lucide-react'
import api from '../services/api'
import RiskCard from '../components/RiskCard'
import toast from 'react-hot-toast'

export default function RiskChecker() {
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [bulkPhones, setBulkPhones] = useState('')
  const [bulkResults, setBulkResults] = useState([])
  const [bulkLoading, setBulkLoading] = useState(false)

  const checkRisk = async () => {
    if (!phone.trim()) return toast.error('Enter a phone number')
    setLoading(true)
    try {
      const res = await api.post('/risk/check', { phone: phone.trim() })
      setResult(res.data.data)
      // Add to history
      setHistory(prev => [res.data.data, ...prev.filter(h => h.phone !== phone)].slice(0, 10))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to check risk')
    } finally {
      setLoading(false)
    }
  }

  const handleBulkCheck = async () => {
    const phones = bulkPhones.split('\n').map(p => p.trim()).filter(Boolean)
    if (!phones.length) return toast.error('Enter phone numbers')
    setBulkLoading(true)
    try {
      const res = await api.post('/risk/bulk-check', { phones })
      setBulkResults(res.data.data)
    } catch (err) {
      toast.error('Bulk check failed')
    } finally {
      setBulkLoading(false)
    }
  }

  const formatPhone = (p) => p.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customer Return Risk Checker</h1>
        <p className="text-gray-500">Check return history and risk level before shipping</p>
      </div>

      {/* Single Check */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Phone className="w-5 h-5 text-primary-600" />
          Single Number Check
        </h2>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
              onKeyPress={e => e.key === 'Enter' && checkRisk()}
              placeholder="01XXXXXXXXX"
              className="input pl-10"
              maxLength={11}
            />
          </div>
          <button 
            onClick={checkRisk} 
            disabled={loading || !phone.trim()}
            className="btn-primary px-6"
          >
            {loading ? 'Checking...' : 'Check Risk'}
          </button>
        </div>
      </div>

      {/* Result Card */}
      {result && <RiskCard data={result} loading={false} />}

      {/* Bulk Check */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary-600" />
          Bulk Check (One per line)
        </h2>
        <textarea
          value={bulkPhones}
          onChange={e => setBulkPhones(e.target.value)}
          placeholder="01XXXXXXXXX&#10;01XXXXXXXXX&#10;01XXXXXXXXX"
          rows={4}
          className="input font-mono text-sm"
        />
        <button 
          onClick={handleBulkCheck} 
          disabled={bulkLoading || !bulkPhones.trim()}
          className="btn-secondary mt-3"
        >
          {bulkLoading ? 'Checking...' : 'Check All'}
        </button>

        {bulkResults.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs text-gray-500">
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Risk</th>
                  <th className="px-3 py-2">Return Rate</th>
                  <th className="px-3 py-2">Orders</th>
                  <th className="px-3 py-2">Message</th>
                </tr>
              </thead>
              <tbody>
                {bulkResults.map((r, i) => {
                  if (r.error) return (
                    <tr key={i} className="bg-red-50">
                      <td className="px-3 py-2 font-mono">{r.phone}</td>
                      <td className="px-3 py-2 text-red-600" colSpan={4}>Error: {r.error}</td>
                    </tr>
                  )
                  const ui = r.ui
                  return (
                    <tr key={i} className="border-t">
                      <td className="px-3 py-2 font-mono">{formatPhone(r.phone)}</td>
                      <td className="px-3 py-2">
                        <span className={`badge ${ui.bg} ${ui.text}`}>{r.riskLevel}</span>
                      </td>
                      <td className="px-3 py-2 font-medium">{r.returnRate.toFixed(1)}%</td>
                      <td className="px-3 py-2">{r.stats.totalOrders}</td>
                      <td className="px-3 py-2 text-gray-600 max-w-xs truncate">{r.message}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <History className="w-5 h-5 text-primary-600" />
            Recent Checks
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((h, i) => (
              <button
                key={i}
                onClick={() => setResult(h)}
                className={`p-3 rounded-lg border transition-colors text-left ${h.ui.border} ${h.ui.bg} hover:shadow-md`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-medium">{formatPhone(h.phone)}</span>
                  <span className={`badge ${h.ui.bg} ${h.ui.text} text-xs`}>{h.riskLevel}</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">{h.message}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}