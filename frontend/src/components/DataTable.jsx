function DataTable({ columns, rows, emptyText = 'Không có dữ liệu' }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/50 to-slate-800/30 backdrop-blur-xl shadow-2xl">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-cyan-500/10 text-left border-b border-white/10">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-5 py-4 font-bold text-slate-200 uppercase tracking-wider text-xs">
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.length === 0 && (
              <tr>
                <td className="px-5 py-12 text-center text-slate-400" colSpan={columns.length}>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-slate-700/30 flex items-center justify-center">
                      <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                    <p className="font-medium">{emptyText}</p>
                  </div>
                </td>
              </tr>
            )}
            {rows.map((row, index) => (
              <tr 
                key={row.id ?? index} 
                className="transition-all duration-200 hover:bg-gradient-to-r hover:from-cyan-500/5 hover:to-purple-500/5 group"
              >
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 text-slate-200 font-medium group-hover:text-white transition-colors">
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DataTable
