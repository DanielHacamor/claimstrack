const styles = {
  submitted: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  under_review: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  need_info: 'bg-orange-50 text-orange-700 ring-orange-600/10',
  approved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  rejected: 'bg-red-50 text-red-700 ring-red-600/10',
  paid: 'bg-violet-50 text-violet-700 ring-violet-600/10',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  expired: 'bg-gray-100 text-gray-600 ring-gray-500/10',
  cancelled: 'bg-gray-100 text-gray-600 ring-gray-500/10',
}

export default function StatusBadge({ status = 'submitted' }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${styles[status] || styles.submitted}`}>{status.replaceAll('_', ' ')}</span>
}
