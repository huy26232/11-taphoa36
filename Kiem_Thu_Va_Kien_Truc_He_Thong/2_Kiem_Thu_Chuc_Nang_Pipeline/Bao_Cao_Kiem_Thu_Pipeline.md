# BÁO CÁO KIỂM THỬ CHỨC NĂNG THEO PIPELINE - TẠP HÓA 36 (UTH)

## 1. Tổng Quan Quy Trình Kỹ Thuật (Pipeline)
Mọi chức năng trong hệ thống Tạp Hóa 36 tuân thủ nghiêm ngặt quy trình kỹ thuật phần mềm:
$$\mathbf{Specification} \rightarrow \mathbf{Plan} \rightarrow \mathbf{Tasks} \rightarrow \mathbf{Tests} \rightarrow \mathbf{Code}$$

---

## 2. Các Pipeline Nghiệp Vụ Cốt Lõi

### Pipeline A: Đặt Hàng Trực Tuyến & Thanh Toán (Store Flow)
1. **Khách hàng duyệt danh mục:** Lọc theo ngành hàng hoặc tìm kiếm bằng giọng nói Web Speech.
2. **Thêm vào giỏ hàng:** Kiểm tra tồn kho thời gian thực.
3. **Thanh toán 1 bước (Checkout Modal):** Tự động áp dụng Freeship khi đạt 200.000đ.
4. **Sinh mã VietQR động:** Định dạng EMVCo NAPAS 247 chính xác số tiền và mã hóa AES-GCM.
5. **Ghi nhận hóa đơn:** Đẩy dữ liệu lên CSDL Aiven PostgreSQL và trừ tồn kho.

### Pipeline B: Thu Ngân POS & In Nhiệt K80 (POS Flow)
1. **Quét mã Barcode / Cân điện tử GS1:** Bóc tách mã vạch tự động đưa vào giỏ.
2. **Nhập tiền khách đưa:** Tính toán tức thì tiền thối (đảm bảo không bao giờ hiện tiền thối khi giỏ = 0).
3. **In hóa đơn K80:** Dàn trang CSS chuẩn khổ 80mm với địa chỉ cơ sở chính UTH.
4. **Phát sự kiện BroadcastChannel:** Đồng bộ đa tab sang Store và Admin dưới 50ms.

### Pipeline C: Quản Trị Kho & Nhập Hàng Nhà Cung Cấp (PO Flow)
1. **Tạo đơn nhập hàng (PO):** Chọn nhà cung cấp và danh sách mặt hàng.
2. **Nhập kho thực tế:** Tăng số lượng tồn kho.
3. **Tính lại giá vốn bình quân gia quyền:** Đảm bảo hạch toán biên lợi nhuận chính xác.
4. **Hạch toán Sổ quỹ tiền mặt:** Tạo phiếu Chi tự động.
