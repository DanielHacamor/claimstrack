import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowDownToLine, ArrowUpRight, BadgeCheck, Check, FileText, Flag, LayoutDashboard, Plus, Shield, Users, X, Mail, Send } from 'lucide-react'
import api from './api/client'
import { useAuth } from './context/AuthContext'
import Sidebar from './components/Sidebar'
import TopHeader from './components/TopHeader'
import StatCard from './components/StatCard'
import StatusBadge from './components/StatusBadge'
import DataTable from './components/DataTable'
import BrandLogo from './components/BrandLogo'

const money = value => `₦${Number(value || 0).toLocaleString('en-NG', { maximumFractionDigits: 0 })}`

function Protected({ roles, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace/>
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace/>
  return roles ? children : <AppLayout/>
}

function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('claimtrack_sidebar_collapsed')
    return saved === null ? window.innerWidth < 1024 : saved === 'true'
  })
  const toggleSidebar = () => setSidebarCollapsed(current => {
    const next = !current
    localStorage.setItem('claimtrack_sidebar_collapsed', String(next))
    return next
  })
  const handleLogout = async () => { await logout(); navigate('/login') }
  return <div className="min-h-screen bg-gray-50">
    <Sidebar user={user} collapsed={sidebarCollapsed} onToggle={toggleSidebar}/>
    <div className={`min-h-screen transition-[padding] duration-200 ${sidebarCollapsed ? 'pl-[76px]' : 'pl-[250px]'}`}>
      <TopHeader user={user} onLogout={handleLogout}/>
      <main className="mx-auto max-w-[1600px] p-8 max-sm:p-4"><Outlet/></main>
    </div>
  </div>
}

function PageHeading({ title, description, action }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div><h1 className="m-0 text-2xl font-bold tracking-tight text-gray-900">{title}</h1>{description && <p className="mb-0 mt-1.5 text-sm text-gray-500">{description}</p>}</div>
    {action}
  </div>
}

function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  if (user) return <Navigate to="/dashboard" replace/>
  const submit = async event => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try { await login(form.email, form.password); navigate('/dashboard') }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to sign in. Please try again.') }
    finally { setLoading(false) }
  }
  return <div className="grid min-h-screen place-items-center bg-gray-50 px-4 py-10">
    <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
      <BrandLogo className="mb-8 w-64 items-start"/>
      <h1 className="m-0 text-2xl font-bold text-gray-900">Welcome back</h1><p className="mb-6 mt-2 text-sm text-gray-500">Sign in to manage insurance claims.</p>
      {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <label className="mb-4 block text-sm font-medium text-gray-700">Email<input className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" type="email" autoComplete="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })}/></label>
      <label className="mb-6 block text-sm font-medium text-gray-700">Password<input className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" type="password" autoComplete="current-password" required value={form.password} onChange={event => setForm({ ...form, password: event.target.value })}/></label>
      <button disabled={loading} className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">{loading ? 'Signing in…' : 'Sign in'}</button>
    </form>
  </div>
}

function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [claims, setClaims] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/claims?page=1')])
      .then(([statsResponse, claimsResponse]) => {
        setStats(statsResponse.data.data)
        setClaims(claimsResponse.data.data.data || [])
      })
      .catch(requestError => setError(requestError.response?.data?.message || 'Dashboard data could not be loaded.'))
  }, [])
  if (error) return <div role="alert" className="rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-700">{error}</div>
  const pendingMix = stats ? stats.pending_count / Math.max(stats.total_claims, 1) * 100 : 0
  return <>
    <PageHeading title="Dashboard" description={`Good to see you, ${user.name}. Here's your claims overview.`}/>
    {!stats ? <div className="grid h-40 place-items-center rounded-xl border border-gray-100 bg-white text-sm text-gray-500">Loading dashboard…</div> : <>
      <div className="grid grid-cols-3 gap-5 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <StatCard title="Total claim amount paid" value={money(stats.total_paid)} subtext="Across paid claims" icon={BadgeCheck} tone="emerald" progress={stats.total_claims ? stats.paid_count / stats.total_claims * 100 : 0}/>
        <StatCard title="Total pending claims" value={money(stats.pending_amount)} subtext={`${stats.pending_count.toLocaleString()} claims need attention`} icon={AlertTriangle} tone="amber" progress={pendingMix}/>
        <section className="flex flex-col justify-between rounded-xl border border-amber-100 bg-amber-50/70 p-6 shadow-sm">
          <div><div className="mb-3 grid size-10 place-items-center rounded-xl bg-amber-100 text-amber-700"><Flag size={19}/></div><h2 className="m-0 text-base font-semibold text-gray-900">Need a hand?</h2><p className="mb-4 mt-2 text-sm leading-6 text-gray-600">Contact our team if you have a question about a claim or policy.</p></div>
          <a href="mailto:support@claimtrack.local" className="inline-flex w-fit items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-amber-500">Report issue<ArrowUpRight size={15}/></a>
        </section>
      </div>
      <div className="mt-5 grid grid-cols-3 items-stretch gap-5 max-xl:grid-cols-2 max-sm:grid-cols-1">
        <StatCard title="Total active policies" value={stats.active_policies.toLocaleString()} subtext="Policies currently in force" icon={Shield} tone="blue"/>
        <StatCard title="Total active claims" value={stats.active_claims.toLocaleString()} subtext="Submitted, under review, or awaiting information" icon={FileText} tone="violet"/>
        <aside className="row-span-2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm max-xl:col-span-2 max-sm:col-span-1 max-xl:row-span-1">
          <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><LayoutDashboard size={19}/></span><div><h2 className="m-0 text-base font-semibold text-gray-900">ClaimTrack V2</h2><p className="m-0 mt-0.5 text-xs text-gray-500">Quick actions</p></div></div>
          <ul className="m-0 space-y-4 p-0 text-sm text-gray-600">
            <li className="flex items-center gap-3"><Check size={17} className="text-emerald-600"/> Claims queue <span className="ml-auto font-semibold text-gray-900">{stats.pending_count.toLocaleString()}</span></li>
            <li className="flex items-center gap-3"><Check size={17} className="text-emerald-600"/> Approved claims <span className="ml-auto font-semibold text-gray-900">{stats.approved_count?.toLocaleString() ?? '—'}</span></li>
            <li className="flex items-center gap-3"><Check size={17} className="text-emerald-600"/> Active policies <span className="ml-auto font-semibold text-gray-900">{stats.active_policies.toLocaleString()}</span></li>
          </ul>
          <div className="my-5 border-t border-gray-100"/>
          <Link to="/claims" className="block rounded-lg border border-gray-200 px-4 py-2.5 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50">Open claims queue</Link>
        </aside>
        <RequestCard title="Claim requests" count={stats.total_claims} rows={[
          [`Below ₦100k`, stats.claim_amount_below_100k, 'pending'],
          [`₦100k – ₦500k`, stats.claim_amount_100k_to_500k, 'pending'],
        ]}/>
        <RequestCard title="Policy requests" count={stats.active_policy_requests + stats.inactive_policy_requests} rows={[
          ['Active policies', stats.active_policy_requests, 'policies'],
          ['Expired or cancelled', stats.inactive_policy_requests, 'policies'],
        ]}/>
      </div>
      <section className="mt-5 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between px-5 py-4"><div><h2 className="m-0 text-base font-semibold text-gray-900">Recent claims</h2><p className="m-0 mt-1 text-xs text-gray-500">Latest activity in your account</p></div><Link to="/claims" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">View all</Link></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-5 py-3">Claim</th><th className="px-5 py-3">Policy</th><th className="px-5 py-3">Incident date</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y divide-gray-100">{claims.slice(0, 5).map(claim => <tr key={claim.id}><td className="px-5 py-4"><Link className="font-semibold text-gray-800 hover:text-emerald-700" to={`/claims/${claim.id}`}>{claim.claim_number}</Link></td><td className="px-5 py-4 text-gray-600">{claim.policy?.policy_number}</td><td className="px-5 py-4 text-gray-600">{claim.incident_date?.slice(0,10)}</td><td className="px-5 py-4 font-medium">{money(claim.claim_amount)}</td><td className="px-5 py-4"><StatusBadge status={claim.status}/></td></tr>)}</tbody></table></div>
      </section>
    </>}
  </>
}

function RequestCard({ title, count, rows }) {
  return <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
    <div className="flex items-center justify-between"><div><p className="m-0 text-sm font-medium text-gray-500">{title}</p><p className="mb-0 mt-2 text-3xl font-bold tracking-tight text-gray-900">{count.toLocaleString()}</p></div><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><FileText size={19}/></span></div>
    <div className="mt-5 grid grid-cols-2 gap-3">{rows.map(([label, value, suffix]) => <div key={label} className="rounded-lg bg-gray-50 p-3"><p className="m-0 text-xs text-gray-500">{label}</p><p className="mb-0 mt-1 text-sm font-semibold text-gray-800">{Number(value).toLocaleString()} {suffix}</p></div>)}</div>
  </section>
}

function ClaimsList() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [claims, setClaims] = useState([])
  const [pagination, setPagination] = useState({ page: 1, lastPage: 1, total: 0 })
  const [filters, setFilters] = useState({ search: '', status: '', date_from: '', date_to: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true)
      const params = { page: pagination.page }
      Object.entries(filters).forEach(([key, value]) => { if (value) params[key] = value })
      api.get('/claims', { params }).then(response => {
        const pageData = response.data.data
        setClaims(pageData.data || [])
        setPagination(current => ({ ...current, page: pageData.current_page, lastPage: pageData.last_page, total: pageData.total }))
        setError('')
      }).catch(requestError => setError(requestError.response?.data?.message || 'Claims could not be loaded.'))
        .finally(() => setLoading(false))
    }, filters.search ? 250 : 0)
    return () => clearTimeout(timer)
  }, [filters, pagination.page])
  const updateFilters = next => { setFilters(next); setPagination(current => ({ ...current, page: 1 })) }
  return <>
    <PageHeading title="Claims" description="Search, filter, and review insurance claims." action={['customer','admin'].includes(user.role) && <Link to="/claims/new" className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"><Plus size={17}/>New Claim</Link>}/>
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      <div className="px-5 pt-5"><h2 className="m-0 text-base font-semibold text-gray-900">Claim history</h2><p className="mb-0 mt-1 text-xs text-gray-500">{pagination.total.toLocaleString()} claims found</p></div>
      <DataTable claims={claims} page={pagination.page} lastPage={pagination.lastPage} total={pagination.total} onPageChange={page => setPagination(current => ({ ...current, page }))} filters={filters} onFilterChange={updateFilters} loading={loading} onRowClick={id => navigate(`/claims/${id}`)}/>
    </section>
  </>
}

function PoliciesPage() {
  const [policies, setPolicies] = useState([])
  const [error, setError] = useState('')
  useEffect(() => { api.get('/policies').then(response => setPolicies(response.data.data.data || [])).catch(requestError => setError(requestError.response?.data?.message || 'Policies could not be loaded.')) }, [])
  return <>
    <PageHeading title="Policies" description="Review the insurance policies associated with your account."/>
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <section className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr>{['Policy number','Customer','Type','Coverage','Premium','Term','Status'].map(label => <th className="px-5 py-3 font-semibold" key={label}>{label}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{policies.map(policy => <tr key={policy.id}><td className="px-5 py-4 font-semibold text-gray-800">{policy.policy_number}</td><td className="px-5 py-4 text-gray-600">{policy.customer?.name || '—'}</td><td className="px-5 py-4 capitalize text-gray-600">{policy.type}</td><td className="px-5 py-4">{money(policy.coverage_amount)}</td><td className="px-5 py-4">{money(policy.premium)}</td><td className="px-5 py-4 text-gray-600">{policy.start_date?.slice(0,10)} – {policy.end_date?.slice(0,10)}</td><td className="px-5 py-4"><StatusBadge status={policy.status}/></td></tr>)}</tbody></table>{!policies.length && !error && <p className="p-8 text-center text-sm text-gray-500">No policies found.</p>}</section>
  </>
}

function NewClaim() {
  const navigate = useNavigate()
  const [policies, setPolicies] = useState([])
  const [form, setForm] = useState({ policy_id: '', incident_date: '', description: '', claim_amount: '' })
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useEffect(() => { api.get('/policies').then(response => setPolicies(response.data.data.data || [])).catch(requestError => setError(requestError.response?.data?.message || 'Policies could not be loaded.')) }, [])
  const selectFiles = event => {
    const chosen = Array.from(event.target.files || [])
    const invalid = chosen.find(file => file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'application/pdf'].includes(file.type))
    if (invalid) { setError(`${invalid.name} is not a JPG, PNG, or PDF under 5 MB.`); return }
    setError('')
    setFiles(chosen)
  }
  const submit = async event => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await api.post('/claims', form)
      const claim = response.data.data
      for (const file of files) {
        const payload = new FormData()
        payload.append('file', file)
        await api.post(`/claims/${claim.id}/documents`, payload)
      }
      navigate(`/claims/${claim.id}`)
    } catch (requestError) { setError(requestError.response?.data?.message || 'Could not submit the claim.') }
    finally { setLoading(false) }
  }
  return <>
    <PageHeading title="File a claim" description="Tell us what happened and attach supporting documents."/>
    <form onSubmit={submit} className="mx-auto max-w-2xl rounded-xl border border-gray-100 bg-white p-7 shadow-sm max-sm:p-5">
      {error && <div role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">
        <label className="text-sm font-medium text-gray-700">Policy<select required value={form.policy_id} onChange={event => setForm({ ...form, policy_id: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5"><option value="">Select a policy</option>{policies.map(policy => <option key={policy.id} value={policy.id}>{policy.policy_number} — {policy.type}</option>)}</select></label>
        <label className="text-sm font-medium text-gray-700">Incident date<input type="date" required max={new Date().toISOString().slice(0,10)} value={form.incident_date} onChange={event => setForm({ ...form, incident_date: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>
      </div>
      <label className="mt-5 block text-sm font-medium text-gray-700">Claim amount<input type="number" min="0.01" step="0.01" required value={form.claim_amount} onChange={event => setForm({ ...form, claim_amount: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5" placeholder="0.00"/></label>
      <label className="mt-5 block text-sm font-medium text-gray-700">Incident description<textarea required minLength={10} rows={5} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} className="mt-1.5 block w-full resize-y rounded-lg border border-gray-200 px-3 py-2.5" placeholder="Describe what happened…"/></label>
      <label className="mt-5 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 py-6 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40">
        <ArrowDownToLine size={23} className="mb-2 text-emerald-600"/>
        <span className="text-sm font-semibold text-gray-700">{files.length ? `${files.length} file${files.length === 1 ? '' : 's'} selected` : 'Upload supporting documents'}</span>
        <span className="mt-1 text-xs text-gray-500">JPG, PNG or PDF · maximum 5 MB per file</span>
        <input type="file" multiple accept=".jpg,.jpeg,.png,.pdf" onChange={selectFiles} className="sr-only"/>
      </label>
      {files.length > 0 && <ul className="mt-3 space-y-2">{files.map(file => <li key={`${file.name}-${file.size}`} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600"><span className="truncate">{file.name}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles(current => current.filter(item => item !== file))} className="ml-3 text-gray-400 hover:text-red-600"><X size={16}/></button></li>)}</ul>}
      <button disabled={loading} className="mt-6 w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Submitting…' : 'Submit claim'}</button>
    </form>
  </>
}

function ClaimDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [claim, setClaim] = useState(null)
  const [status, setStatus] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const loadClaim = () => api.get(`/claims/${id}`).then(response => setClaim(response.data.data))
  useEffect(() => {
    setLoading(true)
    loadClaim().catch(requestError => setError(requestError.response?.data?.message || 'Claim could not be loaded.')).finally(() => setLoading(false))
  }, [id])
  const updateStatus = async event => {
    event.preventDefault()
    setError('')
    try {
      await api.patch(`/claims/${id}/status`, { status, note })
      setNotice('Claim status updated.')
      setStatus('')
      setNote('')
      await loadClaim()
    } catch (requestError) { setError(requestError.response?.data?.message || 'Status update failed.') }
  }
  const download = async document => {
    try {
      const response = await api.get(`/documents/${document.id}/download`, { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const anchor = window.document.createElement('a')
      anchor.href = url
      anchor.download = document.original_name
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (requestError) { setError(requestError.response?.data?.message || 'Document could not be downloaded.') }
  }
  if (loading) return <div className="rounded-xl border border-gray-100 bg-white p-8 text-sm text-gray-500">Loading claim…</div>
  if (error && !claim) return <div role="alert" className="rounded-xl bg-red-50 p-5 text-sm text-red-700">{error}</div>
  if (!claim) return null
  const transitions = { submitted: ['under_review'], under_review: ['approved', 'rejected', 'need_info'], need_info: ['under_review'], approved: ['paid'], paid: [], rejected: [] }
  const nextStatuses = transitions[claim.status] || []
  return <>
    <PageHeading title={claim.claim_number} description={`Claim details · Policy ${claim.policy?.policy_number || '—'}`} action={<StatusBadge status={claim.status}/>}/>
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {notice && <div role="status" className="mb-4 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</div>}
    <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)] items-start gap-5 max-lg:grid-cols-1">
      <div className="space-y-5">
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="m-0 text-base font-semibold text-gray-900">Claim information</h2>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 text-sm max-sm:grid-cols-1">
            <Info label="Incident date" value={claim.incident_date?.slice(0,10)}/>
            <Info label="Claim amount" value={money(claim.claim_amount)}/>
            <Info label="Submitted" value={claim.created_at?.slice(0,10)}/>
            <Info label="Claim status" value={<StatusBadge status={claim.status}/>}/>
            <div className="col-span-2 max-sm:col-span-1"><Info label="Description" value={claim.description}/></div>
          </dl>
        </section>
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="m-0 text-base font-semibold text-gray-900">Status timeline</h2>
          <ol className="mb-0 mt-6 space-y-0 pl-1">{(claim.status_history || []).map((item, index) => <li key={item.id} className="relative flex gap-4 pb-6 last:pb-0">
            {index < claim.status_history.length - 1 && <span className="absolute bottom-0 left-[9px] top-5 w-px bg-gray-200"/>}
            <span className="relative z-10 mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700"><Check size={12}/></span>
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold capitalize text-gray-800">{item.to_status.replaceAll('_',' ')}</span><time className="text-xs text-gray-400">{item.created_at?.slice(0,16).replace('T',' ')}</time></div><p className="mb-0 mt-1 text-sm text-gray-500">{item.note || 'Status updated'}{item.changer?.name ? ` · ${item.changer.name}` : ''}</p></div>
          </li>)}</ol>
        </section>
        {['officer', 'admin'].includes(user.role) && nextStatuses.length > 0 && <form onSubmit={updateStatus} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="m-0 text-base font-semibold text-gray-900">Update status</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 max-sm:grid-cols-1">
            <label className="text-sm font-medium text-gray-700">New status<select required value={status} onChange={event => setStatus(event.target.value)} className="mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5"><option value="">Select status</option>{nextStatuses.map(value => <option value={value} key={value}>{value.replaceAll('_',' ')}</option>)}</select></label>
            <label className="text-sm font-medium text-gray-700">Note{['rejected','need_info'].includes(status) && <span className="text-red-600"> *</span>}<textarea required={['rejected','need_info'].includes(status)} rows={2} value={note} onChange={event => setNote(event.target.value)} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5" placeholder="Add a note"/></label>
          </div>
          <button className="mt-4 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Submit update</button>
        </form>}
      </div>
      <div className="space-y-5">
        <DetailCard title="Customer" icon={Users}><Info label="Name" value={claim.customer?.name}/><Info label="Email" value={claim.customer?.email}/><Info label="Phone" value={claim.customer?.phone || 'Not provided'}/></DetailCard>
        <DetailCard title="Policy details" icon={Shield}><Info label="Policy number" value={claim.policy?.policy_number}/><Info label="Policy type" value={<span className="capitalize">{claim.policy?.type}</span>}/><Info label="Coverage" value={claim.policy?.coverage_amount ? money(claim.policy.coverage_amount) : '—'}/><Info label="Policy status" value={claim.policy?.status ? <StatusBadge status={claim.policy.status}/> : '—'}/></DetailCard>
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="m-0 text-base font-semibold text-gray-900">Documents</h2>
          <div className="mt-4 space-y-2">{claim.documents?.length ? claim.documents.map(document => <button key={document.id} onClick={() => download(document)} className="flex w-full items-center gap-3 rounded-lg border border-gray-100 p-3 text-left hover:bg-gray-50"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><FileText size={17}/></span><span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-700">{document.original_name}</span><ArrowDownToLine size={16} className="text-gray-400"/></button>) : <p className="m-0 text-sm text-gray-500">No documents uploaded.</p>}</div>
        </section>
      </div>
    </div>
  </>
}

function Info({ label, value }) {
  return <div><dt className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">{label}</dt><dd className="m-0 break-words text-sm text-gray-800">{value || '—'}</dd></div>
}

function DetailCard({ title, icon: Icon, children }) {
  return <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="mb-5 mt-0 flex items-center gap-2 text-base font-semibold text-gray-900"><Icon size={18} className="text-emerald-600"/>{title}</h2><dl className="space-y-4">{children}</dl></section>
}

function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer', phone: '' })
  const [error, setError] = useState('')
  const load = () => api.get('/users').then(response => setUsers(response.data.data.data || []))
  useEffect(() => { load().catch(requestError => setError(requestError.response?.data?.message || 'Users could not be loaded.')) }, [])
  const create = async event => {
    event.preventDefault(); setError('')
    try { await api.post('/users', form); setForm({ name: '', email: '', password: '', role: 'customer', phone: '' }); await load() }
    catch (requestError) { setError(requestError.response?.data?.message || 'User could not be created.') }
  }
  const remove = async id => { try { await api.delete(`/users/${id}`); await load() } catch (requestError) { setError(requestError.response?.data?.message || 'User could not be deleted.') } }
  return <>
    <PageHeading title="Manage users" description="Create and maintain ClaimTrack accounts."/>
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <div className="grid grid-cols-[minmax(280px,380px)_1fr] items-start gap-5 max-lg:grid-cols-1">
      <form onSubmit={create} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="mb-5 mt-0 text-base font-semibold">Add user</h2>{[['name','Full name','text'],['email','Email address','email'],['password','Temporary password','password'],['phone','Phone (optional)','tel']].map(([key,label,type]) => <label key={key} className="mb-4 block text-sm font-medium text-gray-700">{label}<input type={type} required={key !== 'phone'} minLength={key === 'password' ? 8 : undefined} value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>)}<label className="mb-5 block text-sm font-medium text-gray-700">Role<select value={form.role} onChange={event => setForm({ ...form, role: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5"><option value="customer">Customer</option><option value="officer">Officer</option><option value="admin">Admin</option></select></label><button className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Create user</button></form>
      <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="mb-4 mt-0 text-base font-semibold">Users</h2>{users.map(item => <div key={item.id} className="flex items-center gap-3 border-b border-gray-100 py-3 last:border-0"><span className="grid size-9 place-items-center rounded-full bg-gray-100 text-sm font-semibold text-gray-600">{item.name?.slice(0,1)}</span><div className="min-w-0 flex-1"><p className="m-0 truncate text-sm font-semibold text-gray-800">{item.name}</p><p className="m-0 mt-0.5 truncate text-xs text-gray-500">{item.email}</p></div><span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs capitalize text-gray-600">{item.role}</span><button onClick={() => remove(item.id)} className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button></div>)}</section>
    </div>
  </>
}

function AdminPoliciesPage() {
  const [policies, setPolicies] = useState([])
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState({ policy_number: '', customer_id: '', type: 'auto', coverage_amount: '', premium: '', start_date: '', end_date: '', status: 'active' })
  const [error, setError] = useState('')
  const load = () => api.get('/policies').then(response => setPolicies(response.data.data.data || []))
  useEffect(() => { Promise.all([load(), api.get('/users')]).then(([, response]) => setCustomers((response.data.data.data || []).filter(user => user.role === 'customer'))).catch(requestError => setError(requestError.response?.data?.message || 'Policy data could not be loaded.')) }, [])
  const create = async event => {
    event.preventDefault(); setError('')
    try { await api.post('/policies', form); setForm({ policy_number: '', customer_id: '', type: 'auto', coverage_amount: '', premium: '', start_date: '', end_date: '', status: 'active' }); await load() }
    catch (requestError) { setError(requestError.response?.data?.message || 'Policy could not be created.') }
  }
  const remove = async id => { try { await api.delete(`/policies/${id}`); await load() } catch (requestError) { setError(requestError.response?.data?.message || 'Policy could not be deleted.') } }
  return <>
    <PageHeading title="Manage policies" description="Create and maintain customer policies."/>
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <div className="grid grid-cols-[minmax(280px,380px)_1fr] items-start gap-5 max-lg:grid-cols-1">
      <form onSubmit={create} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="mb-5 mt-0 text-base font-semibold">Add policy</h2>
        <label className="mb-4 block text-sm font-medium text-gray-700">Policy number<input required value={form.policy_number} onChange={event => setForm({ ...form, policy_number: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>
        <label className="mb-4 block text-sm font-medium text-gray-700">Customer<select required value={form.customer_id} onChange={event => setForm({ ...form, customer_id: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5"><option value="">Select a customer</option>{customers.map(customer => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-3"><label className="mb-4 block text-sm font-medium text-gray-700">Type<select value={form.type} onChange={event => setForm({ ...form, type: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5">{['auto','home','health','life'].map(type => <option key={type}>{type}</option>)}</select></label><label className="mb-4 block text-sm font-medium text-gray-700">Status<select value={form.status} onChange={event => setForm({ ...form, status: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5">{['active','expired','cancelled'].map(status => <option key={status}>{status}</option>)}</select></label></div>
        <div className="grid grid-cols-2 gap-3">{[['coverage_amount','Coverage'],['premium','Premium']].map(([key,label]) => <label key={key} className="mb-4 block text-sm font-medium text-gray-700">{label}<input required type="number" min="0" step="0.01" value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>)}</div>
        <div className="grid grid-cols-2 gap-3">{[['start_date','Start date'],['end_date','End date']].map(([key,label]) => <label key={key} className="mb-4 block text-sm font-medium text-gray-700">{label}<input required type="date" value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>)}</div>
        <button className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Create policy</button>
      </form>
      <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"><div className="border-b border-gray-100 p-5"><h2 className="m-0 text-base font-semibold">Policies</h2></div>{policies.map(policy => <div key={policy.id} className="flex items-center gap-3 border-b border-gray-100 px-5 py-4 last:border-0"><div className="min-w-0 flex-1"><p className="m-0 text-sm font-semibold text-gray-800">{policy.policy_number}</p><p className="m-0 mt-1 text-xs text-gray-500">{policy.customer?.name} · {policy.type}</p></div><StatusBadge status={policy.status}/><button onClick={() => remove(policy.id)} className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button></div>)}</section>
    </div>
  </>
}

function AdminMailSettingsPage() {
  const [settings, setSettings] = useState({
    enabled: false,
    host: '',
    port: 587,
    encryption: 'tls',
    username: '',
    password: '',
    from_address: '',
    from_name: '',
    password_configured: false,
    configured: false,
  })
  const [testEmail, setTestEmail] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)

  useEffect(() => {
    api.get('/admin/settings/mail')
      .then(response => setSettings(current => ({ ...current, ...response.data.data })))
      .catch(requestError => setError(requestError.response?.data?.message || 'Mail settings could not be loaded.'))
  }, [])

  const save = async event => {
    event.preventDefault()
    setError('')
    setNotice('')
    setSaving(true)
    try {
      const { password, ...payload } = settings
      const response = await api.put('/admin/settings/mail', payload.password_configured && !password ? { ...payload, password: '' } : settings)
      setSettings(current => ({ ...current, ...response.data.data, password: '' }))
      setNotice('SMTP settings saved securely.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'SMTP settings could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const sendTest = async event => {
    event.preventDefault()
    setError('')
    setNotice('')
    setTesting(true)
    try {
      const response = await api.post('/admin/settings/mail/test', { email: testEmail })
      setNotice(response.data.message)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Test email could not be sent.')
    } finally {
      setTesting(false)
    }
  }

  const update = event => {
    const { name, value, checked, type } = event.target
    setSettings(current => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  return <>
    <PageHeading title="Mail settings" description="Configure SMTP delivery for claim activity notifications."/>
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {notice && <div role="status" className="mb-4 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</div>}
    <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)] items-start gap-5 max-lg:grid-cols-1">
      <form onSubmit={save} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Mail size={19}/></span><div><h2 className="m-0 text-base font-semibold text-gray-900">SMTP server</h2><p className="m-0 mt-1 text-xs text-gray-500">Credentials are encrypted in the database.</p></div></div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${settings.configured ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{settings.configured ? 'Configured' : 'Not configured'}</span>
        </div>
        <label className="mb-5 flex items-center gap-3 rounded-lg bg-gray-50 p-4 text-sm font-medium text-gray-700"><input name="enabled" type="checkbox" checked={settings.enabled} onChange={update} className="size-4 accent-emerald-600"/> Enable transaction email notifications</label>
        <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
          <label className="text-sm font-medium text-gray-700">SMTP host<input name="host" required={settings.enabled} value={settings.host} onChange={update} placeholder="smtp.example.com" className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>
          <label className="text-sm font-medium text-gray-700">Port<input name="port" type="number" min="1" max="65535" required value={settings.port} onChange={update} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>
          <label className="text-sm font-medium text-gray-700">Encryption<select name="encryption" value={settings.encryption} onChange={update} className="mt-1.5 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5"><option value="tls">TLS / STARTTLS</option><option value="ssl">SSL</option><option value="none">None</option></select></label>
          <label className="text-sm font-medium text-gray-700">SMTP username<input name="username" value={settings.username} onChange={update} autoComplete="off" className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>
          <label className="text-sm font-medium text-gray-700">SMTP password<input name="password" type="password" value={settings.password} onChange={update} autoComplete="new-password" placeholder={settings.password_configured ? 'Saved securely; enter to replace' : 'SMTP password or app password'} className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/><span className="mt-1 text-xs font-normal text-gray-500">Leave blank to keep the current password.</span></label>
          <label className="text-sm font-medium text-gray-700">From email<input name="from_address" type="email" required={settings.enabled} value={settings.from_address} onChange={update} placeholder="claims@example.com" className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>
          <label className="col-span-2 text-sm font-medium text-gray-700 max-sm:col-span-1">Sender name<input name="from_name" value={settings.from_name} onChange={update} placeholder="ClaimTrack" className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>
        </div>
        <button disabled={saving} className="mt-6 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">{saving ? 'Saving…' : 'Save SMTP settings'}</button>
      </form>

      <div className="space-y-5">
        <form onSubmit={sendTest} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <span className="mb-3 grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Send size={18}/></span>
          <h2 className="m-0 text-base font-semibold text-gray-900">Test delivery</h2>
          <p className="mb-4 mt-2 text-sm leading-6 text-gray-500">Save enabled SMTP settings first, then send a test email to verify delivery.</p>
          <label className="block text-sm font-medium text-gray-700">Test recipient<input type="email" required value={testEmail} onChange={event => setTestEmail(event.target.value)} placeholder="you@example.com" className="mt-1.5 block w-full rounded-lg border border-gray-200 px-3 py-2.5"/></label>
          <button disabled={testing || !settings.configured} className="mt-4 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50">{testing ? 'Sending…' : 'Send test email'}</button>
        </form>
        <section className="rounded-xl border border-blue-100 bg-blue-50/60 p-5">
          <h3 className="m-0 text-sm font-semibold text-gray-900">Who gets notified?</h3>
          <ul className="mb-0 mt-3 space-y-2 pl-5 text-sm leading-6 text-gray-600">
            <li>All admin users on claim submission, document upload, and status changes.</li>
            <li>The customer associated with that claim on each claim activity.</li>
            <li>The assigned officer on document uploads and status changes.</li>
          </ul>
          <p className="mb-0 mt-3 text-xs leading-5 text-gray-500">Notifications are queued. Keep a Laravel queue worker running to deliver them.</p>
        </section>
      </div>
    </div>
  </>
}

function App() {
  return <BrowserRouter><Routes>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
    <Route element={<Protected/>}>
      <Route path="/dashboard" element={<Dashboard/>}/>
      <Route path="/claims" element={<ClaimsList/>}/>
      <Route path="/claims/:id" element={<ClaimDetail/>}/>
      <Route path="/policies" element={<PoliciesPage/>}/>
      <Route path="/claims/new" element={<Protected roles={['customer','admin']}><NewClaim/></Protected>}/>
      <Route path="/admin/users" element={<Protected roles={['admin']}><AdminUsersPage/></Protected>}/>
      <Route path="/admin/policies" element={<Protected roles={['admin']}><AdminPoliciesPage/></Protected>}/>
      <Route path="/admin/settings/mail" element={<Protected roles={['admin']}><AdminMailSettingsPage/></Protected>}/>
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
  </Routes></BrowserRouter>
}

export default App
