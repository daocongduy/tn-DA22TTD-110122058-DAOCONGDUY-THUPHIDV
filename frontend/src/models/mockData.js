export const studentsSeed = [
  {
    id: 1,
    name: 'Trần Minh Khoa',
    className: 'Mầm A1',
    dob: '2020-03-12',
    status: 'Chưa đóng phí',
    debt: 2100000,
  },
  {
    id: 2,
    name: 'Lê Bảo Ngân',
    className: 'Mầm A1',
    dob: '2020-09-21',
    status: 'Đã đóng',
    debt: 0,
  },
  {
    id: 3,
    name: 'Nguyễn Gia Hân',
    className: 'Chồi B2',
    dob: '2019-11-08',
    status: 'Chưa đóng phí',
    debt: 1750000,
  },
  {
    id: 4,
    name: 'Phạm Hoàng Phúc',
    className: 'Lá C1',
    dob: '2019-06-02',
    status: 'Đã đóng',
    debt: 0,
  },
  {
    id: 5,
    name: 'Võ Khánh An',
    className: 'Chồi B2',
    dob: '2019-12-15',
    status: 'Chưa đóng phí',
    debt: 1920000,
  },
]

export const feeTypesSeed = [
  { id: 1, name: 'Học phí', amount: 1200000, cycle: 'Hàng tháng' },
  { id: 2, name: 'Tiền ăn', amount: 900000, cycle: 'Hàng tháng' },
  { id: 3, name: 'Bán trú', amount: 650000, cycle: 'Hàng tháng' },
]

export const invoicesSeed = [
  {
    id: 'INV-2401',
    student: 'Trần Minh Khoa',
    className: 'Mầm A1',
    amount: 2750000,
    status: 'Chưa thanh toán',
    createdAt: '2026-03-05',
  },
  {
    id: 'INV-2402',
    student: 'Lê Bảo Ngân',
    className: 'Mầm A1',
    amount: 2750000,
    status: 'Đã thanh toán',
    createdAt: '2026-03-03',
  },
  {
    id: 'INV-2403',
    student: 'Nguyễn Gia Hân',
    className: 'Chồi B2',
    amount: 2550000,
    status: 'Chưa thanh toán',
    createdAt: '2026-03-07',
  },
  {
    id: 'INV-2404',
    student: 'Võ Khánh An',
    className: 'Chồi B2',
    amount: 2550000,
    status: 'Đã thanh toán',
    createdAt: '2026-03-06',
  },
]

export const monthlyRevenueSeed = [
  { month: 'T1', revenue: 98000000, debt: 16500000 },
  { month: 'T2', revenue: 102000000, debt: 13800000 },
  { month: 'T3', revenue: 109500000, debt: 12500000 },
  { month: 'T4', revenue: 113000000, debt: 10900000 },
  { month: 'T5', revenue: 118200000, debt: 9400000 },
  { month: 'T6', revenue: 121800000, debt: 8900000 },
]

export const paymentRatioSeed = [
  { name: 'Đã thanh toán', value: 78 },
  { name: 'Chưa thanh toán', value: 22 },
]

export const classSummarySeed = [
  { className: 'Mầm A1', total: 38, paidRate: 82, debt: 9600000 },
  { className: 'Chồi B2', total: 35, paidRate: 74, debt: 12400000 },
  { className: 'Lá C1', total: 32, paidRate: 86, debt: 7200000 },
]
