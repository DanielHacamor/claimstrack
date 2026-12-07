import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, Plus, Sparkles } from 'lucide-react'

export default function TopHeader({ user, onLogout }) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [newsOpen, setNewsOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/95 px-8 backdrop-blur max-sm:px-4">
      <div className="text-sm text-gray-500 max-sm:hidden">Insurance claims <span className="mx-2 text-gray-300">/</span><span className="font-medium text-gray-800">Workspace</span></div>
      <div className="ml-auto flex items-center gap-3">
        {['customer', 'admin'].includes(user.role) && <button onClick={() => navigate('/claims/new')} className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"><Plus size={17}/>New Claim</button>}
        <div className="relative max-sm:hidden">
          <button onClick={() => setNewsOpen(!newsOpen)} className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"><Sparkles size={16}/>What's New</button>
          {newsOpen && <div className="absolute right-0 top-12 w-64 rounded-xl border border-gray-100 bg-white p-4 text-sm shadow-lg"><b className="flex items-center gap-2 text-gray-800"><Bell size={16} className="text-emerald-600"/> Portal updates</b><p className="mb-0 mt-2 text-gray-500">Claim status history and secure document downloads are ready to use.</p></div>}
        </div>
        <div className="relative">
          <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 rounded-full p-1.5 pr-2 hover:bg-gray-50">
            <span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-sm font-bold uppercase text-emerald-800">{user.name?.slice(0,1)}</span>
            <span className="text-left max-sm:hidden"><span className="block text-sm font-semibold text-gray-800">{user.name}</span><span className="block text-xs capitalize text-gray-500">{user.role}</span></span>
            <ChevronDown size={16} className="text-gray-400"/>
          </button>
          {profileOpen && <div className="absolute right-0 top-12 w-48 rounded-xl border border-gray-100 bg-white p-2 shadow-lg"><div className="border-b border-gray-100 px-3 py-2 text-xs text-gray-500">{user.email}</div><button onClick={onLogout} className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">Sign out</button></div>}
        </div>
      </div>
    </header>
  )
}
