# BÁO CÁO CLEAN CODE VÀ LÀM SẠCH CƠ SỞ DỮ LIỆU

**Dự án:** Tạp Hóa 36 - Hệ thống Bán lẻ & Siêu thị Thông minh (UTH)

---

## 1. Clean Code & Tối Ưu Hóa Mã Nguồn (Refactoring)
- **Loại bỏ triệt để AI Slop & Hiệu ứng lòe loẹt:**
  - Loại bỏ hoàn toàn các lớp CSS chữ gradient lòe loẹt (`bg-clip-text text-transparent`) trên tiêu đề.
  - Thay thế icon cảm xúc thô (🏠 🚀 🔥) bằng vector icon chuẩn nét `Material Symbols` stroke 1.5.
  - Áp dụng triệt để nguyên lý **Quiet Chrome vs. Rich Content**: Giữ thanh điều hướng, nút bấm và khung viền ở sắc thái trung tính, dành điểm nhấn màu sắc cho thẻ sản phẩm thật và mã VietQR.
  - Chuẩn hóa nhịp lưới 4px (padding, margin, gap là bội số của 4: 8px, 12px, 16px, 20px, 24px).
- **Sửa lỗi chặn thao tác giao diện (DOM Event Trapping):**
  - Khắc phục lỗi `#cartDrawerBackdrop` chặn click khi đóng giỏ hàng bằng cách chuyển sang `pointer-events-none` mặc định và chỉ bật `pointer-events-auto` khi giỏ hàng mở.
- **Tối ưu hóa hàm tính tiền thối tại POS:**
  - Đảm bảo khi giỏ hàng = 0đ, màn hình hiển thị `Thối lại: 0đ` trung tính, không bao giờ tự ý hiển thị số tiền thối sai lệch.

---

## 2. Làm Sạch & Khử Trùng Lặp Cơ Sở Dữ Liệu (Database Deduplication)
- **Thống kê trước và sau khi làm sạch:**
  - Số bản ghi thô ban đầu: **893 sản phẩm** (chứa nhiều mã vạch trùng lặp, lặp tên, nhiều bản sao của Sting dâu, bún gạo giá 500.000đ bất thường).
  - Số bản ghi sau khi khử trùng lặp (Deduplication): **819 sản phẩm duy nhất** (100% Unique Barcode & Unique Product Identity).
- **Chuẩn hóa giá bán và ngành hàng:**
  - Sửa lỗi giá bất thường (bún gạo 500.000đ $\rightarrow$ 15.000đ).
  - Chuẩn hóa toàn bộ slug danh mục thô (`mi_goi` $\rightarrow$ `Thực phẩm ăn liền`, `sua_bo` $\rightarrow$ `Bánh kẹo & Ăn vặt`, `gia_vi` $\rightarrow$ `Gia vị & Nước chấm`).
- **Khởi tạo bảng Quản lý Tài khoản (users):**
  - Tạo cấu trúc bảng `users` chuẩn bảo mật mã hóa mật khẩu SHA-256 kèm Salt.
  - Khởi tạo sẵn 4 tài khoản phân quyền chuẩn RBAC: `admin`, `thungan`, `khohang`, `sinhvien_uth`.
