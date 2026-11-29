# BÁO CÁO KIỂM SOÁT VÀ XÁC THỰC DỮ LIỆU ĐẦU VÀO (INPUT VALIDATION & SECURITY)

**Dự án:** Tạp Hóa 36 - Hệ thống Bán lẻ & Siêu thị Thông minh UTH  

---

## 1. Nguyên Tắc An Ninh Dữ Liệu
Hệ thống tuân thủ nguyên tắc **"Never Trust User Input"** (Không tin cậy dữ liệu người dùng). Mọi tham số truyền vào qua HTTP Body, URL Query, Form hay Barcode Scanner đều trải qua 2 tầng bảo vệ:
1. **Sanitization (Khử nhiễm):** Làm sạch ký tự điều khiển, thẻ HTML, ký tự nháy đơn/kép trước khi đưa vào bộ nhớ.
2. **Validation (Xác thực):** Kiểm tra tính hợp lệ về kiểu dữ liệu (Type), định dạng (Format) và miền giá trị (Range).

---

## 2. Ma Trận Kiểm Soát 7 Véc-Tơ Đầu Vào (Input Vectors)

| Véc-tơ Đầu Vào | Nguy Cơ Tiềm Ẩn | Cơ Chế Kiểm Soát & Xử Lý | Kết Quả Đạt Được |
| :--- | :--- | :--- | :---: |
| **1. Mã độc XSS** | Kẻ tấn công chèn `<script>` vào tên khách hàng | Hàm `sanitizeHtml()` chuyển đổi sang thực thể HTML an toàn (`&lt;script&gt;`) | **An toàn 100%** |
| **2. SQL Injection** | Kẻ tấn công nhập chuỗi phá vỡ câu lệnh SQL | Dùng truy vấn tham số hóa (Parameterized Queries `$1, $2`) + `sanitizeSqlParam()` | **An toàn 100%** |
| **3. Số điện thoại** | Khách hàng nhập số giả hoặc quá ngắn/dài | Biểu thức chính quy Regex chuẩn đầu số nhà mạng Việt Nam (Viettel, Vina, Mobi) | **Chính xác 100%** |
| **4. Mã vạch Barcode** | Quét mã vạch rác hoặc ký tự lạ gây treo máy | Kiểm tra độ dài 6-18 ký tự và chuẩn hóa tiền tố EAN-13 / GS1 | **Chính xác 100%** |
| **5. Số lượng giỏ hàng** | Khách nhập số âm để gian lận tiền | Hàm `validateOrderItems()` chặn số lượng $\le 0$, số thập phân | **Chặn triệt để** |
| **6. Đơn giá sản phẩm** | Nhập giá âm hoặc NaN | Hàm `validateMoney()` ép kiểu số nguyên dương, loại bỏ NaN | **Chặn triệt để** |
| **7. Mật khẩu đăng ký** | Đặt mật khẩu quá yếu (1 ký tự) | Yêu cầu độ dài tối thiểu 6 ký tự, mã hóa băm SHA-256 kèm Salt | **An toàn cao** |
