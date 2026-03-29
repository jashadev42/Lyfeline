import { Outlet, NavLink } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Layout({ session }) {
  const handleLogout = () => supabase.auth.signOut()

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col max-w-md mx-auto relative">

      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-12 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Lyfeline</h1>
          <p className="text-xs text-gray-500 mt-0.5">Emergency response, one tap away</p>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs text-gray-500 hover:text-gray-300 transition"
        >
          Logout
        </button>
      </header>

      {/* Page content */}
      <main className="flex-1 overflow-y-auto px-5 pb-28">
        <Outlet />
      </main>

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-gray-900 border-t border-gray-800 flex">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 text-xs font-medium transition ${
              isActive ? 'text-red-500' : 'text-gray-500 hover:text-gray-300'
            }`
          }
        >
          <span className="text-xl mb-0.5">🚨</span>
          Emergencies
        </NavLink>
        <NavLink
          to="/contacts"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 text-xs font-medium transition ${
              isActive ? 'text-red-500' : 'text-gray-500 hover:text-gray-300'
            }`
          }
        >
          <span className="text-xl mb-0.5">👥</span>
          Contacts
        </NavLink>
      </nav>
    </div>
  )
}
