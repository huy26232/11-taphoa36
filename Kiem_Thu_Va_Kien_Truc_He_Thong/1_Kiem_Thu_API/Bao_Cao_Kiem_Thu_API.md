# BÁO CÁO KIỂM THỬ TỰ ĐỘNG REST API - TẠP HÓA 36 (UTH)

**Đơn vị thực hiện:** Nhóm 11 - Trường Đại học Giao Thông Vận Tải TP.HCM (UTH)  
**Môn học:** Lập Trình Web  
**Giảng viên hướng dẫn:** ThS. Trần Thịnh Mạnh Đức  
**Sinh viên phụ trách:** Trần Ngọc Lâm - MSSV: 034206001749  

---

## 1. Mục Tiêu Kiểm Thử
Bộ kiểm thử tự động nhằm xác minh tính đúng đắn, an toàn bảo mật và khả năng phục hồi của toàn bộ 15 REST API endpoints trên cả 2 môi trường:
- **Môi trường Cloud:** Vercel Serverless Function + Aiven PostgreSQL Cloud
- **Môi trường Local:** Node.js HTTP Server + Dual-Mode Fallback Database

---

## 2. Bảng Ma Trận Ca Kiểm Thử (Test Case Matrix)

| Mã Ca | Endpoint | Phương Thức | Mục Tiêu & Dữ Liệu Đầu Vào | Kết Quả Mong Đợi | Trạng Thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **API-01** | `/api/health` | GET | Kiểm tra sức khỏe hệ thống và metadata UTH | `200 OK`, JSON `{ status: 'ok', institution: '...UTH...' }` | **PASS** |
| **API-02** | `/api/products` | GET | Lấy danh sách 819+ sản phẩm đã làm sạch | `200 OK`, Array > 800 items | **PASS** |
| **API-03** | `/api/products` | POST | Gửi payload thiếu tên hoặc giá bán | `400 Bad Request`, thông báo lỗi rõ ràng | **PASS** |
| **API-04** | `/api/products` | POST | Thêm mới 1 sản phẩm hợp lệ kèm mã vạch | `201 Created`, sản phẩm lưu bền vững | **PASS** |
| **API-05** | `/api/branches` | GET | Tra cứu cơ sở chính UTH (02 Võ Oanh) | `200 OK`, chứa `branch_main` | **PASS** |
| **API-06** | `/api/branches` | POST | Tự tạo chi nhánh mới trên giao diện | `201 Created`, lưu chi nhánh | **PASS** |
| **API-07** | `/api/orders` | GET | Lịch sử hóa đơn bán lẻ tại quầy POS & Online | `200 OK`, danh sách đơn hàng | **PASS** |
| **API-08** | `/api/orders` | POST | Gửi hóa đơn rỗng không có mặt hàng | `400 Bad Request` | **PASS** |
| **API-09** | `/api/orders` | POST | Thanh toán đơn hàng POS hợp lệ | `201 Created`, trừ tồn kho tức thì | **PASS** |
| **API-10** | `/api/auth/login` | POST | Đăng nhập Admin (`admin` / `admin123`) | `200 OK`, trả về Token + Role Admin | **PASS** |
| **API-11** | `/api/auth/login` | POST | Đăng nhập với mật khẩu sai | `401 Unauthorized` | **PASS** |
| **API-12** | `/api/auth/register` | POST | Khách hàng đăng ký tài khoản mới | `201 Created`, gán role `customer` | **PASS** |
| **API-13** | `/api/auth/register` | POST | Đăng ký trùng tên đăng nhập đã có | `409 Conflict`, báo lỗi tài khoản | **PASS** |
| **API-14** | `/api/users` | GET | Tra cứu danh bạ tài khoản & nhân viên | `200 OK`, **KHÔNG LỘ** mật khẩu/hash | **PASS** |
| **API-15** | `/api/users/:id` | DELETE | Xóa tài khoản nhân viên (bảo vệ admin) | `200 OK` (chặn xóa `user_admin` 403) | **PASS** |

---

## 3. Lệnh Chạy Kiểm Thử Tự Động
```bash
node Kiem_Thu_Va_Kien_Truc_He_Thong/1_Kiem_Thu_API/test_api_suite.js
```
