import { Download, Search } from 'lucide-react'
import StatusBadge from './StatusBadge'

export function exportClaims(claims) {
  const headings = ['Claim ID', 'Customer', 'Policy', 'Policy type', 'Incident date', 'Amount', 'Status']
  const rows = claims.map(claim => [
    claim.claim_number,
    claim.customer?.name,
    claim.policy?.policy_number,
    claim.policy?.type,
    claim.incident_date?.slice(0, 10),
    claim.claim_amount,
    claim.status,
  ])
  const csv = [headings, ...rows].map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'claimtrack-claims.csv'
  anchor.click()
  URL.revokeObjectURL(url)
}

export default function DataTable({ claims, page, lastPage, total, onPageChange, filters, onFilterChange, loading, onRowClick }) {
  return <div>
    <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-5 py-4">
      <label className="relative min-w-[220px] flex-1">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
        <input aria-label="Search claims" className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" placeholder="Search claim, customer or policy" value={filters.search} onChange={event => onFilterChange({ ...filters, search: event.target.value })}/>
      </label>
      <select aria-label="Filter by status" className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600" value={filters.status} onChange={event => onFilterChange({ ...filters, status: event.target.value })}>
        <option value="">All statuses</option>
        {['submitted', 'under_review', 'need_info', 'approved', 'rejected', 'paid'].map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
      </select>
      <input aria-label="Filter incident date from" type="date" className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600" value={filters.date_from} onChange={event => onFilterChange({ ...filters, date_from: event.target.value })}/>
      <input aria-label="Filter incident date to" type="date" className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600" value={filters.date_to} onChange={event => onFilterChange({ ...filters, date_to: event.target.value })}/>
      <button onClick={() => exportClaims(claims)} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"><Download size={16}/>Export</button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-gray-50/80 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3 font-semibold">Claim ID</th><th className="px-5 py-3 font-semibold">Customer / Policy</th><th className="px-5 py-3 font-semibold">Incident date</th><th className="px-5 py-3 font-semibold">Amount</th><th className="px-5 py-3 font-semibold">Status</th></tr></thead>
        <tbody className="divide-y divide-gray-100">
          {claims.map(claim => <tr key={claim.id} onClick={() => onRowClick(claim.id)} className="cursor-pointer hover:bg-gray-50/70">
            <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-800">{claim.claim_number}</td>
            <td className="px-5 py-4"><span className="block font-medium text-gray-800">{claim.customer?.name || '—'}</span><span className="mt-0.5 block text-xs capitalize text-gray-500">{claim.policy?.policy_number} · {claim.policy?.type}</span></td>
            <td className="whitespace-nowrap px-5 py-4 text-gray-600">{claim.incident_date?.slice(0, 10)}</td>
            <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">₦{Number(claim.claim_amount).toLocaleString()}</td>
            <td className="px-5 py-4"><StatusBadge status={claim.status}/></td>
          </tr>)}
          {!loading && claims.length === 0 && <tr><td colSpan="5" className="px-5 py-14 text-center text-gray-500">No claims match these filters.</td></tr>}
          {loading && <tr><td colSpan="5" className="px-5 py-14 text-center text-gray-500">Loading claims…</td></tr>}
        </tbody>
      </table>
    </div>
    <footer className="flex items-center justify-between border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
      <span>{total ? `Showing ${Math.min((page - 1) * 10 + 1, total)}–${Math.min(page * 10, total)} of ${total}` : 'No results'}</span>
      <div className="flex gap-2"><button disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="rounded-lg border border-gray-200 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40">Previous</button><button disabled={page >= lastPage} onClick={() => onPageChange(page + 1)} className="rounded-lg border border-gray-200 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40">Next</button></div>
    </footer>
  </div>
}
