import { NavLink } from 'react-router-dom'
import { Activity, ChevronLeft, ChevronRight, Clock3, FileText, Home, Plus, Settings, Shield, Users } from 'lucide-react'
import BrandLogo from './BrandLogo'

const linkStyle = ({ isActive }) => `group flex items-center gap-3 rounded-lg border-l-[3px] px-3 py-2.5 text-sm transition ${
  isActive
    ? 'border-emerald-600 bg-gray-100 font-semibold text-gray-900'
    : 'border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900'
}`

export default function Sidebar({ user, collapsed, onToggle }) {
  const managementRole = ['admin', 'officer'].includes(user.role)

  return (
    <aside className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r border-gray-100 bg-white py-6 transition-[width,padding] duration-200 ${collapsed ? 'w-[76px] px-3' : 'w-[250px] px-4'}`}>
      <div className={`mb-9 flex items-center ${collapsed ? 'flex-col gap-3' : 'justify-between gap-2'}`}>
        <BrandLogo collapsed={collapsed} className={`min-w-0 ${collapsed ? 'w-10' : 'w-full px-1'}`}/>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={collapsed}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
        >
          {collapsed ? <ChevronRight size={18}/> : <ChevronLeft size={18}/>}
        </button>
      </div>

      <div className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-[.12em] text-gray-400 ${collapsed ? 'sr-only' : ''}`}>General</div>
      <nav className="space-y-1">
        <NavLink to="/dashboard" className={`${linkStyle} ${collapsed ? 'justify-center px-0' : ''}`} title="Dashboard"><Home size={18}/>{!collapsed && <span>Dashboard</span>}</NavLink>
        {['customer', 'admin'].includes(user.role) && <NavLink to="/claims/new" className={`${linkStyle} ${collapsed ? 'justify-center px-0' : ''}`} title="File a Claim"><Plus size={18}/>{!collapsed && <span>File a Claim</span>}</NavLink>}
        <NavLink to="/policies" className={`${linkStyle} ${collapsed ? 'justify-center px-0' : ''}`} title="View Policies"><FileText size={18}/>{!collapsed && <span>View Policies</span>}</NavLink>
        {user.role === 'customer' && <NavLink to="/claims" className={`${linkStyle} ${collapsed ? 'justify-center px-0' : ''}`} title="Claim History"><Clock3 size={18}/>{!collapsed && <span>Claim History</span>}</NavLink>}
      </nav>

      {managementRole && <>
        <div className={`mb-2 mt-8 px-3 text-[11px] font-semibold uppercase tracking-[.12em] text-gray-400 ${collapsed ? 'sr-only' : ''}`}>Management</div>
        <nav className="space-y-1">
          <NavLink to="/claims" className={`${linkStyle} ${collapsed ? 'justify-center px-0' : ''}`} title="All Claims"><Activity size={18}/>{!collapsed && <span>All Claims</span>}</NavLink>
          {user.role === 'admin' && <NavLink to="/admin/users" className={`${linkStyle} ${collapsed ? 'justify-center px-0' : ''}`} title="Manage Users"><Users size={18}/>{!collapsed && <span>Manage Users</span>}</NavLink>}
          {user.role === 'admin' && <NavLink to="/admin/policies" className={`${linkStyle} ${collapsed ? 'justify-center px-0' : ''}`} title="Manage Policies"><Shield size={18}/>{!collapsed && <span>Manage Policies</span>}</NavLink>}
          {user.role === 'admin' && <NavLink to="/admin/settings/mail" className={`${linkStyle} ${collapsed ? 'justify-center px-0' : ''}`} title="Mail Settings"><Settings size={18}/>{!collapsed && <span>Mail Settings</span>}</NavLink>}
        </nav>
      </>}

      {!collapsed && <div className="mt-auto rounded-xl bg-emerald-50 p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800"><Activity size={16} className="text-emerald-600"/> Claims workspace</div>
        <p className="m-0 text-xs leading-5 text-gray-500">Review claim activity and keep every policy moving.</p>
      </div>}
    </aside>
  )
}
