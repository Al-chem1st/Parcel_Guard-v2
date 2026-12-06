import { useAuth } from '../contexts/AuthContext'
import { LogOut, Menu, Bell, Settings } from 'lucide-react'

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()

  return (
    <nav className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold text-primary-600">ParcelGuard</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-2 rounded-lg hover:bg-gray-100 relative" aria-label="Notifications">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          
          <button className="p-2 rounded-lg hover:bg-gray-100" aria-label="Settings">
            <Settings className="w-5 h-5 text-gray-600" />
          </button>

          <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-gray-200">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.company_name || 'Individual Seller'}</p>
            </div>
            <button 
              onClick={logout}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
              aria-label="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}