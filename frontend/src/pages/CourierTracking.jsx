import { useEffect, useState } from "react"
import { Truck, RefreshCw, AlertCircle, CheckCircle, DollarSign, Users, Package } from "lucide-react"
import api from "../services/api"
import { format } from "date-fns"
import ParcelTable from "../components/ParcelTable"

export default function CourierTracking() {
  const [data, setData] = useState({ parcels: [], stats: {}, unpaidCustomers: [] })
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  const [filters, setFilters] = useState({})

  const fetchData = async () => {
    try {
      const [dashboardRes, unpaidRes] = await Promise.all([
        api.get("/courier/dashboard", { params: filters }),
        api.get("/courier/unpaid-cod")
      ])
      setData(prev => ({ 
        ...prev, 
        parcels: dashboardRes.data.data.parcels,
        stats: dashboardRes.data.data.stats,
        unpaidCustomers: unpaidRes.data.data
      }))
    } catch (err) {
      console.error("Failed to fetch:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSync = async () => {
    setSyncing(true)
    try {
      await api.post("/courier/sync")
      await fetchData()
    } catch (err) {
      console.error("Sync failed:", err)
    } finally {
      setSyncing(false)
    }
  }

  useEffect(() => { fetchData() }, [filters])

  const tabs = [
    { id: "all", label: "All Parcels", icon: Package },
    { id: "unpaid", label: "Unpaid COD", icon: DollarSign },
    { id: "customers", label: "COD Customers", icon: Users },
  ]

  if (activeTab === "unpaid") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Unpaid COD Parcels</h1>
            <p className="text-gray-500">Parcels awaiting COD collection</p>
          </div>
          <button onClick={handleSync} disabled={syncing} className="btn-primary">
            <RefreshCw className={`${syncing ? "animate-spin" : ""} w-4 h-4 mr-2`} />
            Sync
          </button>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Phone</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Parcels</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Total COD</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Couriers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.unpaidCustomers.map((c, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{c.customer_name}</td>
                    <td className="px-4 py-3 text-gray-600">{c.customer_phone}</td>
                    <td className="px-4 py-3">{c.parcel_count}</td>
                    <td className="px-4 py-3 font-semibold text-red-600">৳{Number(c.total_cod).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">Mixed</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!data.unpaidCustomers.length && (
            <div className="p-12 text-center text-gray-500">No unpaid COD parcels 🎉</div>
          )}
        </div>
      </div>
    )
  }

  if (activeTab === "customers") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer COD Summary</h1>
          <p className="text-gray-500">All customers with pending COD amounts</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courier Tracking</h1>
          <p className="text-gray-500">Unified view of all parcels from Pathao, Steadfast & RedX</p>
        </div>
        <button onClick={handleSync} disabled={syncing} className="btn-primary">
          <RefreshCw className={`${syncing ? "animate-spin" : ""} w-4 h-4 mr-2`} />
          Sync All Couriers
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total", value: data.stats?.total || 0, color: "blue", icon: Package },
          { label: "Delivered", value: data.stats?.delivered || 0, color: "green", icon: CheckCircle },
          { label: "Returned", value: data.stats?.returned || 0, color: "red", icon: AlertCircle },
          { label: "COD Unpaid", value: data.stats?.cod_unpaid || 0, color: "orange", icon: AlertCircle },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
              <div className={"p-2 rounded-xl bg-" + s.color + "-100"}>
                <s.icon className={"w-5 h-5 text-" + s.color + "-600"} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap gap-4">
          <select
            value={filters.status || ""}
            onChange={e => setFilters(prev => ({ ...prev, status: e.target.value || undefined }))}
            className="input w-auto min-w-[150px]"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="on_the_way">On the Way</option>
            <option value="delivered">Delivered</option>
            <option value="returned">Returned</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={filters.courier || ""}
            onChange={e => setFilters(prev => ({ ...prev, courier: e.target.value || undefined }))}
            className="input w-auto min-w-[150px]"
          >
            <option value="">All Couriers</option>
            <option value="pathao">Pathao</option>
            <option value="steadfast">Steadfast</option>
            <option value="redx">RedX</option>
          </select>
          <select
            value={filters.codStatus || ""}
            onChange={e => setFilters(prev => ({ ...prev, codStatus: e.target.value || undefined }))}
            className="input w-auto min-w-[150px]"
          >
            <option value="">All COD</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="partial">Partial</option>
          </select>
          <input
            type="text"
            placeholder="Search..."
            value={filters.search || ""}
            onChange={e => setFilters(prev => ({ ...prev, search: e.target.value || undefined }))}
            className="input flex-1 min-w-[200px]"
          />
        </div>
      </div>

      <ParcelTable parcels={data.parcels} loading={loading} />
    </div>
  )
}
