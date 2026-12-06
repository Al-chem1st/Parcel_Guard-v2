import { format } from "date-fns"
import { Eye, AlertCircle, CheckCircle, XCircle, Clock, Package, Truck } from "lucide-react"

const statusConfig = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  on_the_way: { label: "On the Way", color: "bg-blue-100 text-blue-800", icon: Truck },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-800", icon: CheckCircle },
  returned: { label: "Returned", color: "bg-red-100 text-red-800", icon: XCircle },
  cancelled: { label: "Cancelled", color: "bg-gray-100 text-gray-800", icon: AlertCircle }
}

const codConfig = {
  paid: { label: "Paid", color: "bg-green-100 text-green-800", icon: CheckCircle },
  unpaid: { label: "Unpaid", color: "bg-red-100 text-red-800", icon: XCircle },
  partial: { label: "Partial", color: "bg-yellow-100 text-yellow-800", icon: AlertCircle },
  not_applicable: { label: "N/A", color: "bg-gray-100 text-gray-600", icon: Package }
}

const courierColors = {
  pathao: "bg-blue-100 text-blue-800",
  steadfast: "bg-green-100 text-green-800",
  redx: "bg-red-100 text-red-800"
}

export default function ParcelTable({ parcels, loading }) {
  if (loading) {
    return (
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tracking</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Courier</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">COD</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-3/4"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-2/3"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-1/3"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  if (!parcels.length) {
    return (
      <div className="card p-12 text-center">
        <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-1">No parcels found</h3>
        <p className="text-gray-500">Sync courier data or adjust filters</p>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tracking</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Courier</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">COD Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {parcels.map(parcel => {
              const status = statusConfig[parcel.status] || statusConfig.pending
              const cod = codConfig[parcel.cod_status] || codConfig.unpaid
              const StatusIcon = status.icon
              const CodIcon = cod.icon
              const CourierBadge = courierColors[parcel.courier_name] || "bg-gray-100 text-gray-800"
              
              return (
                <tr key={parcel.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm font-medium text-gray-900">{parcel.courier_order_id}</span>
                  </td>
                  <td className="px-4 py-3">
                    {parcel.tracking_code ? (
                      <span className="font-mono text-sm text-gray-600">{parcel.tracking_code}</span>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{parcel.customer_name || "Unknown"}</p>
                      <p className="text-xs text-gray-500">{parcel.customer_phone}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={"badge " + CourierBadge + " capitalize"}>
                      {parcel.courier_name}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={"badge " + status.color + " flex items-center gap-1"}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={"badge " + cod.color + " flex items-center gap-1"}>
                      <CodIcon className="w-3 h-3" />
                      {cod.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {parcel.cod_amount > 0 ? (
                      <span className="text-sm font-medium text-gray-900">৳{parcel.cod_amount.toLocaleString()}</span>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {format(new Date(parcel.created_at), "dd MMM yyyy")}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      
      <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
        <span>Showing {parcels.length} parcels</span>
      </div>
    </div>
  )
}
