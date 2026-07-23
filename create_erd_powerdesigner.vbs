' Script tự động tạo Physical Data Model trong PowerDesigner
' CÁCH DÙNG:
' 1. Mở PowerDesigner
' 2. File → New Model → Physical Data Model → chọn MySQL 5.x → OK
' 3. Tools → Execute Commands → Edit/Run Script
' 4. Copy paste code này vào → Run (F5)

Option Explicit

Dim Model
Dim Table, Column, Reference, Key

' Lấy model hiện tại
Set Model = ActiveModel

' Kiểm tra model có tồn tại và đúng loại không
If (Model Is Nothing) Then
   MsgBox "Không có model nào đang mở!" & vbCrLf & vbCrLf & _
          "Vui lòng tạo Physical Data Model trước:" & vbCrLf & _
          "File → New Model → Physical Data Model → MySQL 5.x", vbExclamation
   WScript.Quit
End If

If Model.ObjectType <> PdPDM.cls_Model Then
   MsgBox "Model hiện tại không phải Physical Data Model!" & vbCrLf & vbCrLf & _
          "Vui lòng tạo Physical Data Model:" & vbCrLf & _
          "File → New Model → Physical Data Model → MySQL 5.x", vbExclamation
   WScript.Quit
End If

Model.Name = "He_Thong_Thu_Phi"
Model.Code = "he_thong_thu_phi"

' ==================== TẠO CÁC BẢNG ====================

' 1. Bảng schools
Set Table = Model.Tables.CreateNew()
Table.Name = "Trường học"
Table.Code = "truong_hoc"
AddColumn Table, "Mã trường", "ma_truong", "INT", True, False, True
AddColumn Table, "Tên trường", "ten_truong", "VARCHAR(255)", False, False, False
AddColumn Table, "Mã code", "ma_code", "VARCHAR(50)", False, False, False
AddColumn Table, "Địa chỉ", "dia_chi", "TEXT", True, False, False
AddColumn Table, "Số điện thoại", "so_dien_thoai", "VARCHAR(20)", True, False, False
AddColumn Table, "Email", "email", "VARCHAR(255)", True, False, False
AddColumn Table, "Tên hiệu trưởng", "ten_hieu_truong", "VARCHAR(255)", True, False, False
AddColumn Table, "Mô tả", "mo_ta", "TEXT", True, False, False
AddColumn Table, "Trạng thái hoạt động", "trang_thai_hoat_dong", "BOOLEAN", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 2. Bảng users
Set Table = Model.Tables.CreateNew()
Table.Name = "Người dùng"
Table.Code = "nguoi_dung"
AddColumn Table, "Mã người dùng", "ma_nguoi_dung", "INT", True, False, True
AddColumn Table, "Mã trường", "ma_truong", "INT", True, False, False
AddColumn Table, "Tên đăng nhập", "ten_dang_nhap", "VARCHAR(100)", False, False, False
AddColumn Table, "Mật khẩu", "mat_khau", "VARCHAR(255)", False, False, False
AddColumn Table, "Email", "email", "VARCHAR(255)", False, False, False
AddColumn Table, "Họ và tên", "ho_va_ten", "VARCHAR(255)", False, False, False
AddColumn Table, "Số điện thoại", "so_dien_thoai", "VARCHAR(20)", True, False, False
AddColumn Table, "Địa chỉ", "dia_chi", "TEXT", True, False, False
AddColumn Table, "Ảnh đại diện", "anh_dai_dien", "VARCHAR(255)", True, False, False
AddColumn Table, "Vai trò", "vai_tro", "ENUM", False, False, False
AddColumn Table, "Trạng thái", "trang_thai", "ENUM", True, False, False
AddColumn Table, "Đăng nhập lần cuối", "dang_nhap_lan_cuoi", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 3. Bảng classes
Set Table = Model.Tables.CreateNew()
Table.Name = "Lớp học"
Table.Code = "lop_hoc"
AddColumn Table, "Mã lớp", "ma_lop", "INT", True, False, True
AddColumn Table, "Mã trường", "ma_truong", "INT", False, False, False
AddColumn Table, "Tên lớp", "ten_lop", "VARCHAR(100)", False, False, False
AddColumn Table, "Mã code", "ma_code", "VARCHAR(50)", False, False, False
AddColumn Table, "Cấp độ", "cap_do", "VARCHAR(50)", True, False, False
AddColumn Table, "Mã giáo viên", "ma_giao_vien", "INT", True, False, False
AddColumn Table, "Sĩ số", "si_so", "INT", True, False, False
AddColumn Table, "Trạng thái hoạt động", "trang_thai_hoat_dong", "BOOLEAN", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 4. Bảng students
Set Table = Model.Tables.CreateNew()
Table.Name = "Học sinh"
Table.Code = "hoc_sinh"
AddColumn Table, "Mã học sinh", "ma_hoc_sinh", "INT", True, False, True
AddColumn Table, "Mã trường", "ma_truong", "INT", False, False, False
AddColumn Table, "Mã lớp", "ma_lop", "INT", False, False, False
AddColumn Table, "Mã phụ huynh", "ma_phu_huynh", "INT", False, False, False
AddColumn Table, "Họ và tên", "ho_va_ten", "VARCHAR(255)", False, False, False
AddColumn Table, "Ngày sinh", "ngay_sinh", "DATE", True, False, False
AddColumn Table, "Giới tính", "gioi_tinh", "ENUM", True, False, False
AddColumn Table, "Mã CCCD", "ma_cccd", "VARCHAR(20)", True, False, False
AddColumn Table, "Mã code", "ma_code", "VARCHAR(50)", False, False, False
AddColumn Table, "Trạng thái", "trang_thai", "ENUM", True, False, False
AddColumn Table, "Ngày nhập học", "ngay_nhap_hoc", "DATE", True, False, False
AddColumn Table, "Ghi chú", "ghi_chu", "TEXT", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 5. Bảng fee_types
Set Table = Model.Tables.CreateNew()
Table.Name = "Loại khoản phí"
Table.Code = "loai_khoan_phi"
AddColumn Table, "Mã loại phí", "ma_loai_phi", "INT", True, False, True
AddColumn Table, "Mã trường", "ma_truong", "INT", False, False, False
AddColumn Table, "Tên khoản phí", "ten_khoan_phi", "VARCHAR(100)", False, False, False
AddColumn Table, "Mô tả", "mo_ta", "TEXT", True, False, False
AddColumn Table, "Số tiền", "so_tien", "DECIMAL(12,2)", False, False, False
AddColumn Table, "Ngày bắt đầu", "ngay_bat_dau", "DATE", True, False, False
AddColumn Table, "Trạng thái hoạt động", "trang_thai_hoat_dong", "BOOLEAN", True, False, False
AddColumn Table, "Bắt buộc", "bat_buoc", "BOOLEAN", False, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 6. Bảng student_fees
Set Table = Model.Tables.CreateNew()
Table.Name = "Khoản phí học sinh"
Table.Code = "khoan_phi_hoc_sinh"
AddColumn Table, "Mã khoản phí HS", "ma_khoan_phi_hs", "INT", True, False, True
AddColumn Table, "Mã học sinh", "ma_hoc_sinh", "INT", False, False, False
AddColumn Table, "Mã loại phí", "ma_loai_phi", "INT", False, False, False
AddColumn Table, "Tháng", "thang", "INT", False, False, False
AddColumn Table, "Năm", "nam", "INT", False, False, False
AddColumn Table, "Số tiền", "so_tien", "DECIMAL(12,2)", False, False, False
AddColumn Table, "Hạn thanh toán", "han_thanh_toan", "DATE", False, False, False
AddColumn Table, "Trạng thái", "trang_thai", "ENUM", True, False, False
AddColumn Table, "Ghi chú", "ghi_chu", "TEXT", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 7. Bảng payments
Set Table = Model.Tables.CreateNew()
Table.Name = "Thanh toán"
Table.Code = "thanh_toan"
AddColumn Table, "Mã thanh toán", "ma_thanh_toan", "INT", True, False, True
AddColumn Table, "Mã giao dịch", "ma_giao_dich", "VARCHAR(50)", True, False, False
AddColumn Table, "Mã khoản phí HS", "ma_khoan_phi_hs", "INT", False, False, False
AddColumn Table, "Mã phụ huynh", "ma_phu_huynh", "INT", False, False, False
AddColumn Table, "Số tiền", "so_tien", "DECIMAL(12,2)", False, False, False
AddColumn Table, "Phương thức TT", "phuong_thuc_tt", "ENUM", True, False, False
AddColumn Table, "Ngày thanh toán", "ngay_thanh_toan", "TIMESTAMP", True, False, False
AddColumn Table, "Số tham chiếu", "so_tham_chieu", "VARCHAR(100)", True, False, False
AddColumn Table, "Ghi chú", "ghi_chu", "TEXT", True, False, False
AddColumn Table, "Trạng thái", "trang_thai", "ENUM", True, False, False
AddColumn Table, "Người xác nhận", "nguoi_xac_nhan", "INT", True, False, False
AddColumn Table, "Thời gian xác nhận", "thoi_gian_xac_nhan", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 8. Bảng attendance
Set Table = Model.Tables.CreateNew()
Table.Name = "Điểm danh"
Table.Code = "diem_danh"
AddColumn Table, "Mã điểm danh", "ma_diem_danh", "INT", True, False, True
AddColumn Table, "Mã học sinh", "ma_hoc_sinh", "INT", False, False, False
AddColumn Table, "Ngày điểm danh", "ngay_diem_danh", "DATE", False, False, False
AddColumn Table, "Trạng thái", "trang_thai", "ENUM", True, False, False
AddColumn Table, "Ghi chú", "ghi_chu", "TEXT", True, False, False
AddColumn Table, "Người ghi nhận", "nguoi_ghi_nhan", "INT", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 9. Bảng notifications
Set Table = Model.Tables.CreateNew()
Table.Name = "Thông báo"
Table.Code = "thong_bao"
AddColumn Table, "Mã thông báo", "ma_thong_bao", "INT", True, False, True
AddColumn Table, "Người nhận", "nguoi_nhan", "INT", False, False, False
AddColumn Table, "Người gửi", "nguoi_gui", "INT", True, False, False
AddColumn Table, "Tiêu đề", "tieu_de", "VARCHAR(255)", False, False, False
AddColumn Table, "Nội dung", "noi_dung", "TEXT", False, False, False
AddColumn Table, "Loại thông báo", "loai_thong_bao", "ENUM", True, False, False
AddColumn Table, "Đã đọc", "da_doc", "BOOLEAN", True, False, False
AddColumn Table, "Thời gian đọc", "thoi_gian_doc", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False

' 10. Bảng notification_settings
Set Table = Model.Tables.CreateNew()
Table.Name = "Cài đặt thông báo"
Table.Code = "cai_dat_thong_bao"
AddColumn Table, "Mã cài đặt", "ma_cai_dat", "INT", True, False, True
AddColumn Table, "Mã người dùng", "ma_nguoi_dung", "INT", False, False, False
AddColumn Table, "Nhắc học phí", "nhac_hoc_phi", "BOOLEAN", True, False, False
AddColumn Table, "Xác nhận thanh toán", "xac_nhan_thanh_toan", "BOOLEAN", True, False, False
AddColumn Table, "Thông báo trường", "thong_bao_truong", "BOOLEAN", True, False, False
AddColumn Table, "Phương thức thông báo", "phuong_thuc_thong_bao", "ENUM", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' 11. Bảng system_settings
Set Table = Model.Tables.CreateNew()
Table.Name = "Cài đặt hệ thống"
Table.Code = "cai_dat_he_thong"
AddColumn Table, "Mã cài đặt", "ma_cai_dat", "INT", True, False, True
AddColumn Table, "Mã trường", "ma_truong", "INT", True, False, False
AddColumn Table, "Khóa cài đặt", "khoa_cai_dat", "VARCHAR(100)", False, False, False
AddColumn Table, "Giá trị", "gia_tri", "TEXT", False, False, False
AddColumn Table, "Mô tả", "mo_ta", "TEXT", True, False, False
AddColumn Table, "Ngày tạo", "ngay_tao", "TIMESTAMP", True, False, False
AddColumn Table, "Ngày cập nhật", "ngay_cap_nhat", "TIMESTAMP", True, False, False

' ==================== TẠO CÁC FOREIGN KEY ====================

CreateReference "FK_nguoi_dung_truong_hoc", "nguoi_dung", "ma_truong", "truong_hoc", "ma_truong"
CreateReference "FK_lop_hoc_truong_hoc", "lop_hoc", "ma_truong", "truong_hoc", "ma_truong"
CreateReference "FK_lop_hoc_giao_vien", "lop_hoc", "ma_giao_vien", "nguoi_dung", "ma_nguoi_dung"
CreateReference "FK_hoc_sinh_truong_hoc", "hoc_sinh", "ma_truong", "truong_hoc", "ma_truong"
CreateReference "FK_hoc_sinh_lop_hoc", "hoc_sinh", "ma_lop", "lop_hoc", "ma_lop"
CreateReference "FK_hoc_sinh_phu_huynh", "hoc_sinh", "ma_phu_huynh", "nguoi_dung", "ma_nguoi_dung"
CreateReference "FK_loai_phi_truong_hoc", "loai_khoan_phi", "ma_truong", "truong_hoc", "ma_truong"
CreateReference "FK_khoan_phi_hs_hoc_sinh", "khoan_phi_hoc_sinh", "ma_hoc_sinh", "hoc_sinh", "ma_hoc_sinh"
CreateReference "FK_khoan_phi_hs_loai_phi", "khoan_phi_hoc_sinh", "ma_loai_phi", "loai_khoan_phi", "ma_loai_phi"
CreateReference "FK_thanh_toan_khoan_phi_hs", "thanh_toan", "ma_khoan_phi_hs", "khoan_phi_hoc_sinh", "ma_khoan_phi_hs"
CreateReference "FK_thanh_toan_phu_huynh", "thanh_toan", "ma_phu_huynh", "nguoi_dung", "ma_nguoi_dung"
CreateReference "FK_thanh_toan_nguoi_xac_nhan", "thanh_toan", "nguoi_xac_nhan", "nguoi_dung", "ma_nguoi_dung"
CreateReference "FK_diem_danh_hoc_sinh", "diem_danh", "ma_hoc_sinh", "hoc_sinh", "ma_hoc_sinh"
CreateReference "FK_diem_danh_nguoi_ghi_nhan", "diem_danh", "nguoi_ghi_nhan", "nguoi_dung", "ma_nguoi_dung"
CreateReference "FK_thong_bao_nguoi_nhan", "thong_bao", "nguoi_nhan", "nguoi_dung", "ma_nguoi_dung"
CreateReference "FK_thong_bao_nguoi_gui", "thong_bao", "nguoi_gui", "nguoi_dung", "ma_nguoi_dung"
CreateReference "FK_cai_dat_tb_nguoi_dung", "cai_dat_thong_bao", "ma_nguoi_dung", "nguoi_dung", "ma_nguoi_dung"
CreateReference "FK_cai_dat_ht_truong_hoc", "cai_dat_he_thong", "ma_truong", "truong_hoc", "ma_truong"

MsgBox "Tạo ERD thành công! Bấm OK để sắp xếp layout tự động."

' Sắp xếp layout tự động
Model.ArrangeSymbols

MsgBox "Hoàn tất! Model đã được tạo và sắp xếp."

' ==================== HÀM HỖ TRỢ ====================

Sub AddColumn(ByRef table, colName, colCode, dataType, nullable, isPK, isIdentity)
   Dim col
   Set col = table.Columns.CreateNew()
   col.Name = colName
   col.Code = colCode
   col.DataType = dataType
   col.Mandatory = Not nullable
   col.Primary = isPK
   col.Identity = isIdentity
End Sub

Sub CreateReference(refName, childTable, childCol, parentTable, parentCol)
   Dim ref, childTbl, parentTbl
   Set childTbl = Model.Tables.Item(childTable)
   Set parentTbl = Model.Tables.Item(parentTable)
   
   Set ref = Model.References.CreateNew()
   ref.Name = refName
   ref.Code = refName
   ref.ChildTable = childTbl
   ref.ParentTable = parentTbl
   ref.Joins.Item(0).ChildTableColumn = childTbl.Columns.Item(childCol)
   ref.Joins.Item(0).ParentTableColumn = parentTbl.Columns.Item(parentCol)
End Sub
