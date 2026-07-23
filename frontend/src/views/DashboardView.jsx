import { User2, Wallet, TriangleAlert } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import DataTable from '../components/DataTable'
import StatCard from '../components/StatCard'
import useDashboardController from '../controllers/useDashboardController'
import { formatCurrency } from '../utils/format'

const pieColors = ['#22d3ee', '#8b5cf6']

function DashboardView() {
  const { stats, unpaidStudents, monthlyRevenue, paymentRatio } = useDashboardController()

  const columns = [
    { key: 'name', title: 'Học sinh' },
    { key: 'className', title: 'Lớp' },
    {
      key: 'debt',
      title: 'Công nợ',
      render: (value) => <span className="font-semibold text-rose-200">{formatCurrency(value)}</span>,
    },
  ]

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Tổng học sinh" value={stats.totalStudents} subtitle="Cập nhật theo thời gian thực" icon={User2} />
        <StatCard title="Tổng doanh thu" value={formatCurrency(stats.totalRevenue)} subtitle="Đã thu trong kỳ" icon={Wallet} />
        <StatCard title="Chưa đóng phí" value={stats.unpaidStudents} subtitle="Cần nhắc phí cho phụ huynh" icon={TriangleAlert} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <article className="glass-panel rounded-3xl p-5 xl:col-span-2">
          <h3 className="text-lg font-semibold text-white">Doanh thu theo tháng</h3>
          <p className="mt-1 text-sm text-slate-300">Theo dõi doanh thu và công nợ theo chu kỳ</p>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="month" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,23,42,0.9)',
                    border: '1px solid rgba(148,163,184,0.3)',
                    borderRadius: '14px',
                    color: '#fff',
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#22d3ee" strokeWidth={2.5} fill="url(#revGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="glass-panel rounded-3xl p-5">
          <h3 className="text-lg font-semibold text-white">Tỉ lệ thanh toán</h3>
          <p className="mt-1 text-sm text-slate-300">Tỷ lệ hóa đơn đã và chưa thanh toán</p>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentRatio} dataKey="value" nameKey="name" innerRadius={70} outerRadius={100} paddingAngle={5}>
                  {paymentRatio.map((_, idx) => (
                    <Cell key={idx} fill={pieColors[idx % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15,23,42,0.9)',
                    border: '1px solid rgba(148,163,184,0.3)',
                    borderRadius: '14px',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="glass-panel rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Học sinh chưa đóng phí</h3>
          <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-200">Cần xử lý</span>
        </div>
        <DataTable columns={columns} rows={unpaidStudents} />
      </article>
    </section>
  )
}

export default DashboardView
