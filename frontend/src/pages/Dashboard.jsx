import { useEffect, useState } from 'react'
import { 
  Truck, Package, CheckCircle, XCircle, AlertCircle, 
  DollarSign, TrendingUp, RefreshCw, Clock 
} from 'lucide-react'
import api from '../services/api'
import { format } from 'date-fns'
import ParcelTable from '../components/ParcelTable'

const statCards = [
  { key: 'total', label: 'Total Parcels', icon: Package, color: 'blue', bg: 'bg-blue-100' },
  { key: 'pending', label: 'Pending', icon: Clock, color: 'yellow', bg: 'bg-yellow-100' },
  { key: 'on_the_way', label: 'On the Way', icon: Truck, color: 'blue', bg: 'bg-blue-100' },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle, color: 'green', bg: 'bg-green-100' },
  { key: 'returned', label: 'Returned', icon: XCircle, color: 'red', bg: 'bg-red-100' },
  { key: 'cod_unpaid', label: 'COD Unpaid', icon: AlertCircle, color: 'orange', bg: 'bg-orange-100' },
  { key: 'cod_pending_amount', label: 'Pending COD (৳)', icon: DollarSign, color: 'purple', bg: 'bg-purple-100' },
]

const iconColors = {
  blue: 'text-blue-600',
  yellow: 'text-yellow-600',
  green: 'text-green-600',
  red: 'text-red-600',
  orange: 'text-orange-600',
  purple: 'text-purple-600'
}

export default function Dashboard() {
  const [stats, setStats] = useState({})
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [filters, setFilters] = useState({})

  const fetchData = async () => {
    try {
      const [statsRes, parcelsRes] = await Promise.all([
        api.get('/courier/dashboard'),
        api.get('/courier/dashboard', { params: { ...filters, limit: 50 } })
      ])
      setStats(statsRes.data.data.stats)
      setParcels(parcelsRes.data.data.parcels)
    } catch (err) {
      console.error('Failed to fetch dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSync = async () => {
    setSyncing(true)
    try {
      await api.post('/courier/sync')
      await fetchData()
    } catch (err) {
      console.error('Sync failed:', err)
    } finally {
      setSyncing(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Overview of your parcels and COD status</p>
        </div>
        <button 
          onClick={handleSync} 
          disabled={syncing}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw className={`${syncing ? 'animate-spin' : ''} w-4 h-4`} />
          Sync All Couriers
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
        {statCards.map(card => {
          const Icon = card.icon
          const value = stats[card.key] || 0
          return (
            <div key={card.key} className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {card.key === 'cod_pending_amount' ? `৳${Number(value).toLocaleString()}` : value}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${card.bg}`}>
                  <Icon className={`w-6 h-6 ${iconColors[card.color]}`} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-4">
          <select
            value={filters.status || ''}
            onChange={e => setFilters(prev => ({ ...prev, status: e.target.value || undefined }))}
            className="input w-auto flex-1 min-w-[150px]"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="on_the_way">On the Way</option>
            <option value="delivered">Delivered</option>
            <option value="returned">Returned</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={filters.courier || ''}
            onChange={e => setFilters(prev => ({ ...prev, courier: e.target.value || undefined }))}
            className="input w-auto min-w-[150px]"
          >
            <option value="">All Couriers</option>
            <option value="pathao">Pathao</option>
            <option value="steadfast">Steadfast</option>
            <option value="redx">RedX</option>
          </select>

          <select
            value={filters.codStatus || ''}
            onChange={e => setFilters(prev => ({ ...prev, codStatus: e.target.value || undefined }))}
            className="input w-auto min-w-[150px]"
          >
            <option value="">All COD Status</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="partial">Partial</option>
          </select>

          <input
            type="text"
            placeholder="Search order, tracking, phone..."
            value={filters.search || ''}
            onChange={e => setFilters(prev => ({ ...prev, search: e.target.value || undefined }))}
            className="input flex-1 min-w-[200px]"
          />
        </div>
      </div>

      {/* Parcels Table */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Parcels</h2>
          <span className="text-sm text-gray-500">{parcels.length} parcels</span>
        </div>
        <ParcelTable parcels={parcels} loading={loading} />
      </div>
    </div>
  )
}