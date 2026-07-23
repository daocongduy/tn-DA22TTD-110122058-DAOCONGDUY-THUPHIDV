function StatCard({ title, value, subtitle, icon: Icon, color = 'cyan' }) {
  const colorClasses = {
    cyan: {
      icon: 'from-cyan-500/20 to-cyan-600/20 text-cyan-400',
      iconHover: 'group-hover:from-cyan-500/30 group-hover:to-cyan-600/30 group-hover:shadow-cyan-500/50',
      value: 'text-transparent bg-clip-text bg-gradient-to-br from-cyan-400 to-cyan-200',
      subtitle: 'text-cyan-300/80',
      glow: 'group-hover:shadow-cyan-500/20'
    },
    purple: {
      icon: 'from-purple-500/20 to-violet-600/20 text-purple-400',
      iconHover: 'group-hover:from-purple-500/30 group-hover:to-violet-600/30 group-hover:shadow-purple-500/50',
      value: 'text-transparent bg-clip-text bg-gradient-to-br from-purple-400 to-violet-300',
      subtitle: 'text-purple-300/80',
      glow: 'group-hover:shadow-purple-500/20'
    },
    amber: {
      icon: 'from-amber-500/20 to-orange-600/20 text-amber-400',
      iconHover: 'group-hover:from-amber-500/30 group-hover:to-orange-600/30 group-hover:shadow-amber-500/50',
      value: 'text-transparent bg-clip-text bg-gradient-to-br from-amber-400 to-orange-300',
      subtitle: 'text-amber-300/80',
      glow: 'group-hover:shadow-amber-500/20'
    },
    emerald: {
      icon: 'from-emerald-500/20 to-green-600/20 text-emerald-400',
      iconHover: 'group-hover:from-emerald-500/30 group-hover:to-green-600/30 group-hover:shadow-emerald-500/50',
      value: 'text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-green-300',
      subtitle: 'text-emerald-300/80',
      glow: 'group-hover:shadow-emerald-500/20'
    },
    rose: {
      icon: 'from-rose-500/20 to-pink-600/20 text-rose-400',
      iconHover: 'group-hover:from-rose-500/30 group-hover:to-pink-600/30 group-hover:shadow-rose-500/50',
      value: 'text-transparent bg-clip-text bg-gradient-to-br from-rose-400 to-pink-300',
      subtitle: 'text-rose-300/80',
      glow: 'group-hover:shadow-rose-500/20'
    }
  }

  const colors = colorClasses[color] || colorClasses.cyan

  return (
    <article className={`glass-panel group rounded-2xl p-6 transition-all duration-300 card-hover ${colors.glow}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">{title}</p>
          <p className={`text-3xl font-black mb-1 ${colors.value}`}>{value}</p>
          {subtitle && <p className={`text-xs font-medium ${colors.subtitle}`}>{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`rounded-xl bg-gradient-to-br ${colors.icon} p-3.5 transition-all duration-300 group-hover:scale-110 shadow-lg ${colors.iconHover}`}>
            <Icon size={24} strokeWidth={2.5} />
          </div>
        )}
      </div>
      <div className="mt-4 h-1 w-full bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-full" />
    </article>
  )
}

export default StatCard
