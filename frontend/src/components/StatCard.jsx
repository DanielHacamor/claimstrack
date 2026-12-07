export default function StatCard({ title, value, subtext, icon: Icon, tone = 'emerald', progress }) {
  const tones = {
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    blue: 'bg-blue-50 text-blue-700',
    violet: 'bg-violet-50 text-violet-700',
  }

  return (
    <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="m-0 text-sm font-medium text-gray-500">{title}</p>
          <p className="mb-0 mt-3 truncate text-3xl font-bold tracking-tight text-gray-900">{value}</p>
        </div>
        {Icon && <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon size={20}/></span>}
      </div>
      {subtext && <p className="mb-0 mt-4 text-xs text-gray-500">{subtext}</p>}
      {typeof progress === 'number' && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Math.max(progress, 4))}%` }}/></div>}
    </section>
  )
}
