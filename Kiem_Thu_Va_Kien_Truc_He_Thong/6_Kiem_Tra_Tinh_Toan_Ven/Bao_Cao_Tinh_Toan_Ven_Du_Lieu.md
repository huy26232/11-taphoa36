# BÁO CÁO KIỂM TRA TÍNH TOÀN VẸN DỮ LIỆU (DATA INTEGRITY REPORT)

**Hệ thống:** Tạp Hóa 36 - Hệ thống Siêu thị & Bán lẻ Thông minh UTH  

---

## 1. Các Ràng Buộc Toàn Vẹn Được Kiểm Tra (Integrity Constraints)

### A. Toàn Vẹn Thực Thể (Entity Integrity)
- Mọi bảng trong hệ thống (`products`, `orders`, `branches`, `users`, `categories`) đều có Khóa chính (`PRIMARY KEY`) mang tính duy nhất, không rỗng (`NOT NULL`).
- **Kết quả kiểm chứng:** Toàn bộ 819 sản phẩm có mã định danh ID duy nhất, không phát hiện bất kỳ trường hợp trùng lặp nào.

### B. Toàn Vẹn Tham Chiếu (Referential Integrity)
- Trường `branch_id` trong bảng `products` và `orders` bắt buộc phải là một ID chi nhánh tồn tại thực tế trong bảng `branches`.
- **Kết quả kiểm chứng:** 100% sản phẩm và đơn hàng liên kết chính xác với cơ sở chính UTH (`branch_main`).

### C. Toàn Vẹn Miền Giá Trị (Domain Integrity)
- Giá bán sản phẩm: $\text{price} > 0$.
- Giá vốn: $\text{costPrice} \ge 0$ và $\text{costPrice} \le \text{price}$ (bảo toàn biên lợi nhuận dương).
- Số lượng tồn kho: $\text{stock} \ge 0$.
- Số ngày hết hạn: $\text{expiryDays} > 0$.
- **Kết quả kiểm chứng:** Không có sản phẩm nào có giá trị âm hoặc rỗng.

### D. Toàn Vẹn Người Dùng & An Ninh Mật Khẩu
- Tên tài khoản `username` là duy nhất (`UNIQUE`).
- Mật khẩu lưu trữ trên cơ sở dữ liệu **100% là chuỗi băm bảo mật SHA-256** (độ dài đúng 64 ký tự hex kèm chuỗi muối `_taphoa36_uth_salt`), tuyệt đối không lưu mật khẩu thô dạng cleartext.
- Vai trò người dùng (`role`) chỉ chấp nhận 4 giá trị định sẵn: `admin`, `cashier`, `warehouse`, `customer`.
