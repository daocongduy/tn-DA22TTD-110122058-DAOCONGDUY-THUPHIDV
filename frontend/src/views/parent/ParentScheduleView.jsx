import { useState } from 'react'

const BLUE = '#1565c0'

const SCHEDULE = [
  { time: '07:00 - 08:00', mon: 'Đón trẻ',        tue: 'Đón trẻ',        wed: 'Đón trẻ',        thu: 'Đón trẻ',        fri: 'Đón trẻ',        sat: 'Đón trẻ',        span: false },
  { time: '08:00 - 08:30', mon: 'Thể dục sáng',   tue: 'Thể dục sáng',   wed: 'Thể dục sáng',   thu: 'Thể dục sáng',   fri: 'Thể dục sáng',   sat: 'Thể dục sáng',   span: false },
  { time: '08:30 - 09:30', mon: 'Học chữ',         tue: 'Học chữ',         wed: 'Học chữ',         thu: 'Học chữ',         fri: 'Học chữ',         sat: 'Học chữ',         span: false },
  { time: '09:30 - 10:00', mon: 'Ăn nhẹ',          tue: 'Ăn nhẹ',          wed: 'Ăn nhẹ',          thu: 'Ăn nhẹ',          fri: 'Ăn nhẹ',          sat: 'Ăn nhẹ',          span: false },
  { time: '10:00 - 11:00', mon: 'Hoạt động',       tue: 'Âm nhạc',         wed: 'Tạo hình',        thu: 'Kể chuyện',       fri: 'Khám phá',        sat: 'Hoạt động',       span: false },
  { time: '11:00 - 14:00', mon: 'Ăn trưa - Ngủ trưa', tue: '', wed: '', thu: '', fri: '', sat: '', span: true },
  { time: '14:00 - 14:30', mon: 'Vệ sinh - Ăn nhẹ',   tue: '', wed: '', thu: '', fri: '', sat: '', span: true },
  { time: '14:30 - 15:00', mon: 'Hoạt động tự do', tue: 'Chơi tự do',      wed: 'Chơi tự do',      thu: 'Chơi tự do',      fri: 'Vận động tự do',  sat: 'Chơi tự do',      span: false },
  { time: '15:00 - 16:00', mon: 'Chơi tự do',      tue: 'Chơi tự do',      wed: 'Chơi tự do',      thu: 'Chơi tự do',      fri: 'Chơi tự do',      sat: 'Chơi tự do',      span: false },
  { time: '16:00 - 17:00', mon: 'Trả trẻ',         tue: 'Trả trẻ',         wed: 'Trả trẻ',         thu: 'Trả trẻ',         fri: 'Trả trẻ',         sat: 'Trả trẻ',         span: false },
]

const EVENTS = [
  { date: '20/05/2024', title: 'Hạn đóng học phí tháng 5', type: 'fee',     desc: 'Vui lòng đóng học phí trước ngày 20/05/2024' },
  { date: '25/05/2024', title: 'Họp phụ huynh cuối kỳ',    type: 'meeting', desc: 'Lúc 8h00 tại hội trường nhà trường' },
  { date: '01/06/2024', title: 'Ngày Quốc tế Thiếu nhi',   type: 'event',   desc: 'Tổ chức vui chơi, văn nghệ cho các bé' },
  { date: '15/06/2024', title: 'Lễ tổng kết năm học',      type: 'event',   desc: 'Lúc 7h30, phụ huynh được mời tham dự' },
  { date: '25/06/2024', title: 'Nghỉ hè',                  type: 'holiday', desc: 'Học sinh nghỉ hè từ 25/6 đến 31/8/2024' },
]

const EVENT_STYLE = {
  fee:     { bg: '#fef2f2', color: '#dc2626', border: '#fecaca', icon: '💰' },
  meeting: { bg: '#dbeafe', color: BLUE,      border: '#bfdbfe', icon: '👥' },
  event:   { bg: '#dcfce7', color: '#16a34a', border: '#bbf7d0', icon: '🎉' },
  holiday: { bg: '#fef9c3', color: '#ca8a04', border: '#fde68a', icon: '🏖️' },
}

const DAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
const KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat']

export default function ParentScheduleView() {
  const [tab, setTab] = useState('schedule')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>7. LỊCH HỌC & SỰ KIỆN</h1>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #dbeafe', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb', padding: '0 20px' }}>
          {[
            { id: 'schedule', label: 'Lịch học' },
            { id: 'events',   label: 'Sự kiện' },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ padding: '12px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? BLUE : '#6b7280', borderBottom: tab === t.id ? `2px solid ${BLUE}` : '2px solid transparent', marginBottom: -2 }}>
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '20px 24px' }}>

          {/* Lịch học */}
          {tab === 'schedule' && (
            <>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#374151', margin: '0 0 14px' }}>Thời khóa biểu</p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: 700 }}>
                  <thead>
                    <tr style={{ background: '#eff6ff' }}>
                      <th style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', width: 110, borderBottom: '1px solid #dbeafe' }}></th>
                      {DAYS.map(d => (
                        <th key={d} style={{ padding: '10px 14px', textAlign: 'center', fontSize: 12, fontWeight: 700, color: BLUE, borderBottom: '1px solid #dbeafe', whiteSpace: 'nowrap' }}>{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SCHEDULE.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f8fbff'}
                        onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                      >
                        <td style={{ padding: '9px 14px', fontSize: 11, fontWeight: 600, color: '#6b7280', whiteSpace: 'nowrap', background: '#fafafa', borderRight: '1px solid #f3f4f6' }}>
                          {row.time}
                        </td>
                        {row.span ? (
                          <td colSpan={6} style={{ padding: '9px 14px', textAlign: 'center', color: '#374151', fontStyle: 'italic', background: '#fffbeb', fontSize: 12 }}>
                            {row.mon}
                          </td>
                        ) : (
                          KEYS.map(k => (
                            <td key={k} style={{ padding: '9px 14px', textAlign: 'center', color: '#374151' }}>
                              {row[k] || ''}
                            </td>
                          ))
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
                <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>
                  * Thời khóa biểu có thể thay đổi tùy theo kế hoạch của nhà trường.
                </p>
                <button style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: BLUE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(21,101,192,0.3)' }}>
                  Tải thời khóa biểu
                </button>
              </div>
            </>
          )}

          {/* Sự kiện */}
          {tab === 'events' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {EVENTS.map((e, i) => {
                const es = EVENT_STYLE[e.type] || EVENT_STYLE.event
                return (
                  <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '14px 16px', borderRadius: 10, background: es.bg, border: `1px solid ${es.border}` }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                      {es.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{e.title}</h4>
                        <span style={{ fontSize: 12, fontWeight: 700, color: es.color, background: '#fff', padding: '2px 10px', borderRadius: 20, border: `1px solid ${es.border}` }}>{e.date}</span>
                      </div>
                      <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{e.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
