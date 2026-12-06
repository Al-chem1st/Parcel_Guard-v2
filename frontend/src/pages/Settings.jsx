import { useState, useEffect } from 'react'
import { Save, Key, Eye, EyeOff, Truck, CheckCircle, AlertCircle } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

const couriers = [
  { id: 'pathao', name: 'Pathao', fields: ['client_id', 'client_secret', 'username', 'password'] },
  { id: 'steadfast', name: 'Steadfast', fields: ['api_key', 'secret'] },
  { id: 'redx', name: 'RedX', fields: ['api_key', 'secret'] },
]

export default function Settings() {
  const { user, updateUser, refetch } = useAuth()
  const [credentials, setCredentials] = useState({})
  const [showSecrets, setShowSecrets] = useState({})
  const [saving, setSaving] = useState({})
  const [activeTab, setActiveTab] = useState('couriers')

  useEffect(() => {
    // Load saved credentials (masked)
    const saved = {}
    couriers.forEach(c => {
      saved[c.id] = {}
      c.fields.forEach(f => {
        saved[c.id][f] = localStorage.getItem(`cred_${c.id}_${f}`) || ''
      })
    })
    setCredentials(saved)
  }, [])

  const handleSave = async (courierId) => {
    setSaving(prev => ({ ...prev, [courierId]: true }))
    try {
      const creds = credentials[courierId]
      // Save to localStorage for demo (in production, send to backend)
      Object.entries(creds).forEach(([key, value]) => {
        if (value) localStorage.setItem(`cred_${courierId}_${key}`, value)
      })
      await api.put('/auth/courier-credentials', { courier_name: courierId, ...creds })
      toast.success(`${couriers.find(c => c.id === courierId)?.name} credentials saved`)
    } catch (err) {
      toast.error('Failed to save credentials')
    } finally {
      setSaving(prev => ({ ...prev, [courierId]: false }))
    }
  }

  const handleChange = (courierId, field, value) => {
    setCredentials(prev => ({
      ...prev,
      [courierId]: { ...prev[courierId], [field]: value }
    }))
  }

  const maskValue = (value) => value ? '•'.repeat(8) : ''

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500">Manage your account and courier integrations</p>
      </div>

      {/* Profile */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Name</label>
            <input value={user.name} className="input" readOnly />
          </div>
          <div>
            <label className="label">Email</label>
            <input value={user.email} className="input" readOnly />
          </div>
          <div>
            <label className="label">Company</label>
            <input value={user.company_name || 'Not set'} className="input" readOnly />
          </div>
        </div>
      </div>

      {/* Courier Credentials */}
      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="flex gap-4 p-4" aria-label="Settings tabs">
            {couriers.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveTab(c.id)}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === c.id 
                    ? 'bg-primary-50 text-primary-700' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Truck className="w-4 h-4 inline mr-1" /> {c.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {couriers.map(c => c.id === activeTab && (
            <div key={c.id} className="space-y-4">
              <h3 className="font-medium text-gray-900">{c.name} API Credentials</h3>
              <p className="text-sm text-gray-500">
                Enter your {c.name} API credentials to enable auto-sync
              </p>
              
              {c.fields.map(field => (
                <div key={field}>
                  <label className="label">{field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</label>
                  <div className="relative">
                    <input
                      type={showSecrets[`${c.id}_${field}`] ? 'text' : 'password'}
                      value={credentials[c.id]?.[field] || ''}
                      onChange={e => handleChange(c.id, field, e.target.value)}
                      placeholder="Enter credential"
                      className="input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecrets(prev => ({ ...prev, [`${c.id}_${field}`]: !prev[`${c.id}_${field}`] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showSecrets[`${c.id}_${field}`] ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              ))}

              <button
                onClick={() => handleSave(c.id)}
                disabled={saving[c.id]}
                className="btn-primary"
              >
                {saving[c.id] ? 'Saving...' : 'Save Credentials'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sync Logs */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Sync Logs</h2>
        <p className="text-sm text-gray-500">Recent courier synchronization history</p>
      </div>
    </div>
  )
}