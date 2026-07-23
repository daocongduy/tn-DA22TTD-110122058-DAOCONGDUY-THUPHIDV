import zipfile
import os

# Nội dung XML của diagram (không có thẻ <mxfile> wrapper)
xml_content = '''<mxGraphModel dx="1422" dy="762" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="2400" pageHeight="1800" math="0" shadow="0">
  <root>
    <mxCell id="0"/>
    <mxCell id="1" parent="0"/>

    <!-- SCHOOL -->
    <mxCell id="2" value="&lt;b&gt;🏫 Trường học (School)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maTruong : int&lt;br&gt;tenTruong : string&lt;br&gt;maSo : string&lt;br&gt;diaChi : string&lt;br&gt;soDienThoai : string&lt;br&gt;email : string&lt;br&gt;tenHieuTruong : string&lt;br&gt;dangHoatDong : boolean&lt;hr&gt;layDanhSachLop()&lt;br&gt;layDanhSachHocSinh()&lt;br&gt;layLichSuHocPhi()&lt;br&gt;layLoaiKhoanPhi()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#0c1f3d;strokeColor=#1e40af;fontColor=#93c5fd;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="60" y="60" width="280" height="280" as="geometry"/>
    </mxCell>

    <!-- CLASS -->
    <mxCell id="3" value="&lt;b&gt;📚 Lớp học (Class)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maLop : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maTruong : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maGiaoVien : int &lt;span style=&quot;color:#f87171;font-size:9px&quot;&gt;★ DA SUA FK&lt;/span&gt;&lt;br&gt;tenLop : string&lt;br&gt;maKhoi : string&lt;br&gt;capDo : string&lt;br&gt;sucChua : int&lt;br&gt;dangHoatDong : boolean&lt;hr&gt;layHocSinh()&lt;br&gt;layGiaoVien()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#041f0f;strokeColor=#166534;fontColor=#86efac;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="400" y="60" width="280" height="260" as="geometry"/>
    </mxCell>

    <!-- FEE TYPE -->
    <mxCell id="4" value="&lt;b&gt;💰 Loại khoản phí (FeeType)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maLoaiPhi : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maTruong : int&lt;br&gt;tenKhoanPhi : string&lt;br&gt;moTa : string&lt;br&gt;soTien : decimal&lt;br&gt;ngayBatDau : &lt;span style=&quot;color:#f87171;font-size:9px&quot;&gt;★ DA SUA (date)&lt;/span&gt;&lt;br&gt;dangHoatDong : boolean&lt;hr&gt;tinhSoTien()&lt;br&gt;kiemTraHoatDong()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#1a1000;strokeColor=#78350f;fontColor=#fde68a;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="740" y="60" width="280" height="280" as="geometry"/>
    </mxCell>

    <!-- SYSTEM SETTINGS -->
    <mxCell id="5" value="&lt;b&gt;⚙️ Cài đặt hệ thống (SystemSettings)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maCaiDat : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maTruong : int&lt;br&gt;khoaCaiDat : string&lt;br&gt;giaTri : text&lt;br&gt;moTa : text&lt;hr&gt;layGiaTri()&lt;br&gt;capNhatGiaTri()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#0f172a;strokeColor=#334155;fontColor=#94a3b8;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="1080" y="60" width="280" height="240" as="geometry"/>
    </mxCell>

    <!-- USER -->
    <mxCell id="6" value="&lt;b&gt;👤 Người dùng (User)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maNguoiDung : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maTruong : int&lt;br&gt;tenDangNhap : string&lt;br&gt;matKhau : string&lt;br&gt;email : string&lt;br&gt;hoTen : string&lt;br&gt;soDienThoai : string&lt;br&gt;diaChi : string&lt;br&gt;vaiTro : enum&lt;br&gt;trangThai : enum&lt;br&gt;lanDangNhapCuoi : timestamp&lt;hr&gt;xacThuc()&lt;br&gt;layDanhSachCon()&lt;br&gt;kiemTraVaiTro()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#160f3b;strokeColor=#4c1d95;fontColor=#c4b5fd;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="60" y="420" width="280" height="380" as="geometry"/>
    </mxCell>

    <!-- STUDENT -->
    <mxCell id="7" value="&lt;b&gt;🧒 Học sinh (Student)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maHocSinh : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maTruong : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maLop : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maPhuHuynh : int&lt;br&gt;hoTen : string&lt;br&gt;ngaySinh : date&lt;br&gt;gioiTinh : enum&lt;br&gt;&lt;span style=&quot;color:#f87171;font-size:9px&quot;&gt;★ maCCCD : string (MOI)&lt;/span&gt;&lt;br&gt;maCode : string&lt;br&gt;trangThai : enum&lt;br&gt;ghiChu : text&lt;hr&gt;layHocPhiPhaiNop()&lt;br&gt;layTongCongNo()&lt;br&gt;layDiemDanh()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#1a0800;strokeColor=#7c2d12;fontColor=#fdba74;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="400" y="380" width="280" height="360" as="geometry"/>
    </mxCell>

    <!-- STUDENT FEE -->
    <mxCell id="8" value="&lt;b&gt;📋 Khoản phí HS (StudentFee)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maKhoanPhi : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maHocSinh : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maLoaiPhi : int&lt;br&gt;thang : int&lt;br&gt;nam : int&lt;br&gt;soTien : decimal&lt;br&gt;ngayHan : date&lt;br&gt;trangThai : enum&lt;br&gt;ghiChu : text&lt;hr&gt;doDong()&lt;br&gt;doQuaHan()&lt;br&gt;laySoTienConLai()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#1a0404;strokeColor=#7f1d1d;fontColor=#fca5a5;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="740" y="380" width="280" height="340" as="geometry"/>
    </mxCell>

    <!-- NOTIF SETTINGS -->
    <mxCell id="9" value="&lt;b&gt;🔔 Cài đặt thông báo (NotifSettings)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maCaiDat : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maNguoiDung : int&lt;br&gt;nhacHocPhi : bool&lt;br&gt;xacNhanThanhToan : bool&lt;br&gt;&lt;span style=&quot;color:#f87171;font-size:9px&quot;&gt;★ thongBaoTruong : bool (DA SUA)&lt;/span&gt;&lt;br&gt;phuongThuc : enum&lt;hr&gt;kiemTraBatTat()&lt;br&gt;capNhat()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#0e1130;strokeColor=#3730a3;fontColor=#a5b4fc;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="1080" y="380" width="280" height="360" as="geometry"/>
    </mxCell>

    <!-- PAYMENT -->
    <mxCell id="10" value="&lt;b&gt;💳 Thanh toán (Payment)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maThanhToan : int&lt;br&gt;maGiaoDich : string&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maKhoanPhi : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maPhuHuynh : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; nguoiXacNhan : int&lt;br&gt;soTien : decimal&lt;br&gt;phuongThuc : enum&lt;br&gt;ngayThanhToan : timestamp&lt;br&gt;trangThai : enum&lt;br&gt;ghiChu : text&lt;hr&gt;xacNhan()&lt;br&gt;huyGiaoDich()&lt;br&gt;layBienLai()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#021a14;strokeColor=#0f766e;fontColor=#ccfbf1;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="400" y="820" width="280" height="350" as="geometry"/>
    </mxCell>

    <!-- ATTENDANCE -->
    <mxCell id="11" value="&lt;b&gt;📅 Điểm danh (Attendance)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maDiemDanh : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maHocSinh : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; nguoiGhiNhan : int&lt;br&gt;ngayDiemDanh : date&lt;br&gt;trangThai : enum&lt;br&gt;ghiChu : text&lt;hr&gt;danhDauCoMat()&lt;br&gt;danhDauVang()&lt;br&gt;layLichSuVang()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#021a19;strokeColor=#134e4a;fontColor=#99f6e4;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="740" y="820" width="280" height="280" as="geometry"/>
    </mxCell>

    <!-- NOTIFICATION -->
    <mxCell id="12" value="&lt;b&gt;📢 Thông báo (Notification)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maThongBao : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; nguoiNhan : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; nguoiGui : int&lt;br&gt;tieuDe : string&lt;br&gt;noiDung : text&lt;br&gt;loaiThongBao : enum&lt;br&gt;daDoc : boolean&lt;br&gt;thoiGianDoc : timestamp&lt;hr&gt;danhDauDaDoc()&lt;br&gt;gui()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#180810;strokeColor=#831843;fontColor=#fbcfe8;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="1080" y="820" width="280" height="310" as="geometry"/>
    </mxCell>

    <!-- COMPLAINT -->
    <mxCell id="13" value="&lt;b&gt;📝 Khiếu nại / Phản hồi (Complaint)&lt;/b&gt;&lt;br&gt;&lt;i&gt;PK&lt;/i&gt; maKhieuNai : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maHocSinh : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; maPhuHuynh : int&lt;br&gt;&lt;i&gt;FK&lt;/i&gt; nguoiPhuTrach : int&lt;br&gt;loai : enum&lt;br&gt;tieuDe : string&lt;br&gt;noiDung : text&lt;br&gt;trangThai : enum&lt;br&gt;mucDoUuTien : enum&lt;br&gt;noiDungPhanHoi : text&lt;hr&gt;phanCong()&lt;br&gt;guiDuyet()&lt;br&gt;phanHoi()" style="shape=rectangle;perimeter=rectanglePerimeter;whiteSpace=wrap;html=1;fillColor=#1a0510;strokeColor=#9f1239;fontColor=#fecdd3;strokeWidth=2;fontSize=11;fontStyle=1;verticalAlign=top;spacing=2;" vertex="1">
      <mxGeometry x="400" y="1220" width="280" height="340" as="geometry"/>
    </mxCell>

    <!-- RELATIONSHIPS -->
    <!-- School → Class (1:N) -->
    <mxCell id="20" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;entryX=0;entryY=0.5;exitX=1;exitY=0.5;strokeColor=#38bdf8;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="2" target="3">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- School → FeeType (1:N) -->
    <mxCell id="21" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=1;entryY=0.5;exitX=0;exitY=0.5;strokeColor=#38bdf8;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="2" target="4">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- School → User (1:N) -->
    <mxCell id="22" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0.5;entryY=1;exitX=0.5;exitY=0;strokeColor=#38bdf8;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="2" target="6">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- School → SystemSettings (1:N) dashed -->
    <mxCell id="23" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0.5;entryY=1;exitX=0.5;exitY=0;strokeColor=#94a3b8;strokeWidth=1;dashed=1;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="2" target="5">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- Class → Student (1:N) -->
    <mxCell id="24" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0;entryY=0.5;exitX=1;exitY=0.5;strokeColor=#4ade80;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="3" target="7">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- User → Student (parent_id, 1:N) -->
    <mxCell id="25" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=1;entryY=0.6;exitX=0;exitY=0.5;strokeColor=#a78bfa;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="6" target="7">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- User → Class (teacher_id, dashed) -->
    <mxCell id="26" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0.5;entryY=0;exitX=0.5;exitY=1;strokeColor=#4ade80;strokeWidth=1;dashed=1;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="6" target="3">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- FeeType → StudentFee (1:N) -->
    <mxCell id="27" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0.5;entryY=1;exitX=0.5;exitY=0;strokeColor=#fbbf24;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="4" target="8">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- Student → StudentFee (1:N) -->
    <mxCell id="28" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=1;entryY=0.5;exitX=0;exitY=0.5;strokeColor=#f87171;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="7" target="8">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- StudentFee → Payment (1:N) -->
    <mxCell id="29" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0.5;entryY=1;exitX=0.5;exitY=0;strokeColor=#f87171;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="8" target="10">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- User → Payment (parent_id, dashed) -->
    <mxCell id="30" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0.5;entryY=0;exitX=0;exitY=0.5;strokeColor=#a78bfa;strokeWidth=1;dashed=1;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="6" target="10">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- Student → Attendance (1:N) -->
    <mxCell id="31" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0.5;entryY=0;exitX=0;exitY=0.5;strokeColor=#2dd4bf;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="7" target="11">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- User → Notification (recipient, 1:N) -->
    <mxCell id="32" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0;entryY=0.5;exitX=1;exitY=0.7;strokeColor=#f472b6;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="6" target="12">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- User → NotifSettings (1:1, dashed) -->
    <mxCell id="33" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0;entryY=0.5;exitX=1;exitY=0.5;strokeColor=#94a3b8;strokeWidth=1;dashed=1;endFill=1;endArrow=ERmandOne;endSize=12;" edge="1" source="6" target="9">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- Student → Complaint (1:N) -->
    <mxCell id="34" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=0.5;entryY=0;exitX=0.5;exitY=1;strokeColor=#f472b6;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="7" target="13">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- User → Complaint (parent, 1:N) -->
    <mxCell id="35" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=1;entryY=0.5;exitX=0;exitY=0.5;strokeColor=#a78bfa;strokeWidth=2;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="6" target="13">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

    <!-- User → Notification (sender, dashed) -->
    <mxCell id="36" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;entryX=1;entryY=0.3;exitX=0;exitY=0.5;strokeColor=#f472b6;strokeWidth=1;dashed=1;endFill=1;endArrow=ERmany;endSize=12;" edge="1" source="6" target="12">
      <mxGeometry relative="1" as="geometry"/>
    </mxCell>

  </root>
</mxGraphModel>'''.encode('utf-8')

output_path = r'C:\xampp\htdocs\he-thong-thu-phi-mam-non\class_diagram.drawio'

# Tạo file ZIP đúng format .drawio
with zipfile.ZipFile(output_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    zf.writestr('diagram.xml', xml_content.decode('utf-8'))

print(f"✅ Đã tạo file: {output_path}")
print(f"   Kích thước: {os.path.getsize(output_path)} bytes")