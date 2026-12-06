import { useEffect, useState } from "react"
import { Search, User, AlertCircle, CheckCircle, Package } from "lucide-react"
import api from "../services/api"
import { format } from "date-fns"

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [riskFilter, setRiskFilter] = useState("")

  const fetchCustomers = async () => {
    try {
      const res = await api.get("/courier/dashboard")
      // Extract unique customers from parcels
      const parcels = res.data.data.parcels
      const customerMap = new Map()
      
      parcels.forEach(p => {
        if (!customerMap.has(p.customer_phone)) {
          customerMap.set(p.customer_phone, {
            phone: p.customer_phone,
            name: p.customer_name,
            address: p.customer_address,
            totalOrders: 0,
            delivered: 0,
            returned: 0,
            totalCOD: 0,
            unpaidCOD: 0,
            couriers: new Set()
          })
        }
        const c = customerMap.get(p.customer_phone)
        c.totalOrders++
        if (p.status === "delivered") c.delivered++
        if (p.status === "returned") c.returned++
        c.totalCOD += p.cod_amount || 0
        if (p.cod_status === "unpaid") c.unpaidCOD += p.cod_amount || 0
        c.couriers.add(p.courier_name)
      })
      
      // Calculate risk
      const customerList = Array.from(customerMap.values()).map(c => {
        const returnRate = c.totalOrders > 0 ? (c.returned / c.totalOrders * 100) : 0
        let riskLevel = "new"
        if (returnRate > 40) riskLevel = "high"
        else if (returnRate >= 25) riskLevel = "medium"
        else if (c.totalOrders > 0) riskLevel = "low"
        
        return { ...c, returnRate, riskLevel, couriers: Array.from(c.couriers) }
      })
      
      setCustomers(customerList)
    } catch (err) {
      console.error("Failed to fetch customers:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCustomers() }, [])

  const riskColors = {
    high: "bg-red-100 text-red-800",
    medium: "bg-yellow-100 text-yellow-800",
    low: "bg-green-100 text-green-800",
    new: "bg-blue-100 text-blue-800"
  }

  const riskIcons = {
    high: AlertCircle,
    medium: AlertCircle,
    low: CheckCircle,
    new: Package
  }

  const filtered = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
                         c.phone.includes(search)
    const matchesRisk = !riskFilter || c.riskLevel === riskFilter
    return matchesSearch && matchesRisk
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500">Customer list with risk analysis</p>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[250px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search name, phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select
            value={riskFilter}
            onChange={e => setRiskFilter(e.target.value)}
            className="input w-auto min-w-[150px]"
          >
            <option value="">All Risk Levels</option>
            <option value="high">High Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="low">Low Risk</option>
            <option value="new">New Customer</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Orders</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delivered</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Returned</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Return Rate</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Risk</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total COD</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unpaid COD</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Couriers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-12 text-center text-gray-500">No customers found</td>
                    </tr>
                  ) : (
                    filtered.map((c, i) => {
                      const RiskIcon = riskIcons[c.riskLevel]
                      return (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                                <User className="w-4 h-4 text-primary-600" />
                              </div>
                              <span className="font-medium text-gray-900">{c.name || "Unknown"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-600 font-mono">{c.phone}</td>
                          <td className="px-4 py-3">{c.totalOrders}</td>
                          <td className="px-4 py-3 text-green-600">{c.delivered}</td>
                          <td className="px-4 py-3 text-red-600">{c.returned}</td>
                          <td className="px-4 py-3 font-medium">{c.returnRate.toFixed(1)}%</td>
                          <td className="px-4 py-3">
                            <span className={`badge ${riskColors[c.riskLevel]} flex items-center gap-1`}>
                              <RiskIcon className="w-3 h-3" />
                              {c.riskLevel.charAt(0).toUpperCase() + c.riskLevel.slice(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3">৳{c.totalCOD.toLocaleString()}</td>
                          <td className="px-4 py-3 text-red-600 font-medium">৳{c.unpaidCOD.toLocaleString()}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {c.couriers.map(courier => (
                                <span key={courier} className="badge bg-gray-100 text-gray-700 capitalize text-xs">
                                  {courier}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
              <span>Showing {filtered.length} of {customers.length} customers</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
