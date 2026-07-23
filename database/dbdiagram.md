```dbml
Enum trang_thai_nguoi_dung {
  admin_system
  admin_school
  staff
  parent
}

Enum trang_thai_tai_khoan {
  active
  inactive
  suspended
}

Enum gioi_tinh_hoc_sinh {
  male
  female
  other
}

Enum trang_thai_hoc_sinh {
  active
  suspended
  graduated
}

Enum trang_thai_khoan_phi {
  pending
  partial
  paid
  overdue
}

Enum phuong_thuc_thanh_toan {
  bank_transfer
  cash
  qr_code
  check
  other
}

Enum trang_thai_thanh_toan {
  pending
  confirmed
  rejected
  refunded
}

Enum trang_thai_diem_danh {
  present
  absent
  late
  sick
  excused
}

Enum loai_thong_bao {
  payment_reminder
  payment_confirmed
  school_announcement
  complaint_update
  system_alert
  other
}

Enum phuong_thuc_nhan_thong_bao {
  email
  sms
  both
}

Table truong_hoc {
  id int [pk, increment]
  ten varchar(255) [unique, not null]
  ma_truong varchar(50) [unique, not null]
  dia_chi text
  so_dien_thoai varchar(20)
  email varchar(255)
  ten_hieu_truong varchar(255)
  mo_ta text
  hoat_dong boolean [default: true]
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]
}

Table lop_hoc {
  id int [pk, increment]
  ma_truong int [not null]
  ten_lop varchar(100) [not null]
  ma_lop varchar(50) [not null]
  cap_do varchar(50)
  ma_giao_vien int
  si_so_toi_da int [default: 30]
  hoat_dong boolean [default: true]
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]

  Indexes {
    (ma_truong, ma_lop) [unique, name: "truong_lop_code"]
  }
}

Table nguoi_dung {
  id int [pk, increment]
  ma_truong int
  ten_dang_nhap varchar(100) [unique, not null]
  mat_khau varchar(255) [not null]
  email varchar(255) [unique, not null]
  ho_ten varchar(255) [not null]
  so_dien_thoai varchar(20)
  dia_chi text
  anh_dai_dien varchar(255)
  vai_tro trang_thai_nguoi_dung [not null]
  trang_thai trang_thai_tai_khoan [default: "active"]
  lan_dang_nhap_cuoi timestamp
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]

  Indexes {
    vai_tro [name: "idx_vai_tro"]
    trang_thai [name: "idx_trang_thai"]
  }
}

Table hoc_sinh {
  id int [pk, increment]
  ma_truong int [not null]
  ma_lop int [not null]
  ma_phu_huynh int [not null]
  ho_ten varchar(255) [not null]
  ngay_sinh date
  gioi_tinh gioi_tinh_hoc_sinh
  ma_cccd varchar(20)
  ma_hoc_sinh varchar(50) [not null]
  trang_thai trang_thai_hoc_sinh [default: "active"]
  ngay_nhap_hoc date
  ghi_chu text
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]

  Indexes {
    (ma_truong, ma_hoc_sinh) [unique, name: "truong_hoc_sinh_code"]
  }
}

Table loai_khoan_phi {
  id int [pk, increment]
  ma_truong int [not null]
  ten_khoan_phi varchar(100) [not null]
  mo_ta text
  so_tien decimal(12,2) [not null]
  ngay_bat_dau date
  hoat_dong boolean [default: true]
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]

  Indexes {
    (ma_truong, ten_khoan_phi) [unique, name: "truong_loai_phi"]
  }
}

Table khoan_phi_hoc_sinh {
  id int [pk, increment]
  ma_hoc_sinh int [not null]
  ma_loai_phi int [not null]
  thang int [not null]
  nam int [not null]
  so_tien decimal(12,2) [not null]
  han_thanh_toan date [not null]
  trang_thai trang_thai_khoan_phi [default: "pending"]
  ghi_chu text
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]

  Indexes {
    (ma_hoc_sinh, ma_loai_phi, thang, nam) [unique, name: "hoc_sinh_phi_thang"]
  }
}

Table thanh_toan {
  id int [pk, increment]
  ma_giao_dich varchar(50) [unique]
  ma_khoan_phi_hs int [not null]
  ma_phu_huynh int [not null]
  so_tien decimal(12,2) [not null]
  phuong_thuc phuong_thuc_thanh_toan [default: "other"]
  ngay_thanh_toan timestamp [default: `CURRENT_TIMESTAMP`]
  so_tham_chieu varchar(100)
  ghi_chu text
  trang_thai trang_thai_thanh_toan [default: "pending"]
  xac_nhan_boi int
  ngay_xac_nhan timestamp
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]

  Indexes {
    ngay_thanh_toan [name: "idx_ngay_thanh_toan"]
    trang_thai [name: "idx_trang_thai_tt"]
  }
}

Table diem_danh {
  id int [pk, increment]
  ma_hoc_sinh int [not null]
  ngay_diem_danh date [not null]
  trang_thai trang_thai_diem_danh [default: "present"]
  ghi_chu text
  ghi_boi int
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]

  Indexes {
    (ma_hoc_sinh, ngay_diem_danh) [unique, name: "hoc_sinh_ngay_diem_danh"]
  }
}

Table thong_bao {
  id int [pk, increment]
  ma_nguoi_nhan int [not null]
  ma_nguoi_gui int
  tieu_de varchar(255) [not null]
  noi_dung text [not null]
  loai_thong_bao loai_thong_bao [default: "other"]
  da_doc boolean [default: false]
  ngay_doc timestamp
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
}

Table cai_dat_thong_bao {
  id int [pk, increment]
  ma_nguoi_dung int [unique, not null]
  nhac_hoc_phi boolean [default: true]
  xac_nhan_thanh_toan boolean [default: true]
  thong_bao_truong boolean [default: true]
  phuong_thuc phuong_thuc_nhan_thong_bao [default: "both"]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]
}

Table cai_dat_he_thong {
  id int [pk, increment]
  ma_truong int
  khoa_cai_dat varchar(100) [not null]
  gia_tri text [not null]
  mo_ta text
  ngay_tao timestamp [default: `CURRENT_TIMESTAMP`]
  ngay_cap_nhat timestamp [default: `CURRENT_TIMESTAMP`]

  Indexes {
    (ma_truong, khoa_cai_dat) [unique, name: "truong_cai_dat"]
  }
}

Ref: truong_hoc.id < lop_hoc.ma_truong [delete: cascade]
Ref: nguoi_dung.id < lop_hoc.ma_giao_vien [delete: set null]
Ref: truong_hoc.id < nguoi_dung.ma_truong [delete: set null]
Ref: truong_hoc.id < hoc_sinh.ma_truong [delete: cascade]
Ref: lop_hoc.id < hoc_sinh.ma_lop [delete: cascade]
Ref: nguoi_dung.id < hoc_sinh.ma_phu_huynh [delete: cascade]
Ref: truong_hoc.id < loai_khoan_phi.ma_truong [delete: cascade]
Ref: hoc_sinh.id < khoan_phi_hoc_sinh.ma_hoc_sinh [delete: cascade]
Ref: loai_khoan_phi.id < khoan_phi_hoc_sinh.ma_loai_phi [delete: cascade]
Ref: khoan_phi_hoc_sinh.id < thanh_toan.ma_khoan_phi_hs [delete: cascade]
Ref: nguoi_dung.id < thanh_toan.ma_phu_huynh [delete: cascade]
Ref: nguoi_dung.id < thanh_toan.xac_nhan_boi [delete: set null]
Ref: hoc_sinh.id < diem_danh.ma_hoc_sinh [delete: cascade]
Ref: nguoi_dung.id < diem_danh.ghi_boi [delete: set null]
Ref: nguoi_dung.id < thong_bao.ma_nguoi_nhan [delete: cascade]
Ref: nguoi_dung.id < thong_bao.ma_nguoi_gui [delete: set null]
Ref: nguoi_dung.id < cai_dat_thong_bao.ma_nguoi_dung [delete: cascade]
Ref: truong_hoc.id < cai_dat_he_thong.ma_truong [delete: cascade]
```
