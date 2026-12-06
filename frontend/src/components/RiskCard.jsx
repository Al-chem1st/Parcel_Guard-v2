import { AlertCircle, CheckCircle, Info, User, Phone, RotateCcw, Package } from "lucide-react"

export default function RiskCard({ data, loading }) {
  if (loading) {
    return (
      <div className="card p-6 animate-pulse space-y-4">
        <div className="h-6 bg-gray-200 rounded w-1/4"></div>
        <div className="h-32 bg-gray-200 rounded"></div>
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-200 rounded"></div>)}
        </div>
      </div>
    )
  }

  if (!data) return null

  const { ui, riskLevel, message, stats, returnRate, customer, phone } = data

  const riskIcons = {
    high: AlertCircle,
    medium: AlertCircle,
    low: CheckCircle,
    new: Info
  }

  const RiskIcon = riskIcons[riskLevel]

  let riskColor = "bg-green-500"
  if (riskLevel === "high") riskColor = "bg-red-500"
  else if (riskLevel === "medium") riskColor = "bg-yellow-500"

  const statColors = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
    yellow: "bg-yellow-100 text-yellow-600"
  }

  // Pre-compute classes
  const headerClass = ui.bg + " border-b border-gray-100 p-6 border-l-4 " + ui.border.replace("border-", "border-l-")
  const badgeClass = ui.bg + " " + ui.text + " badge font-semibold"

  return (
    <div className="card overflow-hidden">
      <div className={headerClass}>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <RiskIcon className={ui.text + " w-5 h-5"} />
              <h3 className="text-lg font-semibold text-gray-900">Risk Analysis</h3>
              <span className={badgeClass}>
                {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)} Risk
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">{message}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">{returnRate.toFixed(1)}%</p>
            <p className="text-xs text-gray-500">Return Rate</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {customer && (
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
              <User className="w-6 h-6 text-primary-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-900">{customer.name}</p>
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <Phone className="w-4 h-4" /> {phone}
              </p>
              {customer.address && (
                <p className="text-xs text-gray-400 mt-1 truncate">{customer.address}</p>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <StatCard label="Total Orders" value={stats.totalOrders} icon={Package} color="blue" />
          <StatCard label="Delivered" value={stats.delivered} icon={CheckCircle} color="green" />
          <StatCard label="Returned" value={stats.returned} icon={RotateCcw} color="red" />
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Return Rate</span>
            <span className="font-medium text-gray-900">{returnRate.toFixed(1)}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={riskColor + " h-full rounded-full transition-all duration-500"}
              style={{ width: Math.min(returnRate, 100) + "%" }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0%</span>
            <span>25%</span>
            <span>40%</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
    yellow: "bg-yellow-100 text-yellow-600"
  }
  
  return (
    <div className="p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500">{label}</span>
        <Icon className={"w-5 h-5 " + colors[color]} />
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}
