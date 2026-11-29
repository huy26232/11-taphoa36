# SƠ ĐỒ THAO TÁC CƠ SỞ DỮ LIỆU - TẠP HÓA 36 (UTH)

Hệ thống quản trị CSDL chuẩn hóa trên nền tảng **PostgreSQL Cloud (Aiven)** và đồng bộ cục bộ **Dual-Mode Engine**.

---

## 1. Sơ Đồ Thực Thể - Mối Quan Hệ (ERD - Entity Relationship Diagram)

```mermaid
erDiagram
    BRANCHES ||--o{ PRODUCTS : "chứa"
    BRANCHES ||--o{ ORDERS : "thuộc về"
    CATEGORIES ||--o{ PRODUCTS : "phân loại"
    USERS ||--o{ ORDERS : "lập hóa đơn"

    BRANCHES {
        varchar(50) id PK
        varchar(255) name
        text address
        varchar(50) type
        timestamp created_at
    }

    CATEGORIES {
        varchar(50) id PK
        varchar(255) name
    }

    PRODUCTS {
        varchar(50) id PK
        varchar(255) name
        varchar(50) barcode UK
        varchar(100) category
        numeric cost_price
        numeric price
        int stock
        varchar(50) unit
        int expiry_days
        varchar(50) branch_id FK
        text image_url
        timestamp created_at
    }

    USERS {
        varchar(50) id PK
        varchar(50) username UK
        varchar(255) password_hash
        varchar(100) full_name
        varchar(100) email
        varchar(20) phone
        varchar(30) role
        varchar(20) status
        timestamp created_at
    }

    ORDERS {
        varchar(50) id PK
        varchar(50) code UK
        varchar(50) branch_id FK
        varchar(20) customer_phone
        varchar(100) customer_name
        numeric total_amount
        varchar(50) payment_method
        varchar(50) status
        jsonb items
        timestamp created_at
    }
```

---

## 2. Sơ Đồ Luồng Dữ Liệu CSDL (Data Flow Diagram - DFD Level 1)

```mermaid
flowchart TD
    Customer["Khách Hàng (Store)"] -->|1. Tạo đơn mua hàng| API["Node.js / Vercel API"]
    Cashier["Thu Ngân (POS)"] -->|2. Quét mã & Thanh toán| API
    Admin["Quản Trị Viên (Admin)"] -->|3. Thêm/Sửa SP, Nhập PO| API

    subgraph Database["Cơ Sở Dữ Liệu Aiven PostgreSQL Cloud"]
        T_Users["Bảng USERS (Tài khoản & Phân quyền)"]
        T_Products["Bảng PRODUCTS (819+ Sản phẩm)"]
        T_Orders["Bảng ORDERS (Hóa đơn & Chi tiết JSONB)"]
        T_Branches["Bảng BRANCHES (Chi nhánh UTH)"]
    end

    API -->|SELECT / INSERT| T_Users
    API -->|UPDATE tồn kho / SELECT| T_Products
    API -->|INSERT hóa đơn mới| T_Orders
    API -->|SELECT chi nhánh| T_Branches
```

---

## 3. Các Thao Tác CRUD Cốt Lõi Trên Database

1. **Create (Thêm mới):**
   - Đăng ký người dùng mới: `INSERT INTO users (id, username, password_hash, full_name, role) VALUES (...)`
   - Tạo đơn hàng: `INSERT INTO orders (id, code, branch_id, total_amount, items) VALUES (...)`
   - Thêm sản phẩm mới: `INSERT INTO products (id, name, barcode, price, stock) VALUES (...)`
2. **Read (Truy vấn):**
   - Danh sách sản phẩm: `SELECT * FROM products ORDER BY name ASC`
   - Kiểm tra đăng nhập: `SELECT * FROM users WHERE username = $1 AND status = 'active'`
   - Báo cáo doanh thu: `SELECT SUM(total_amount) FROM orders WHERE created_at >= CURRENT_DATE`
3. **Update (Cập nhật):**
   - Trừ kho khi bán hàng: `UPDATE products SET stock = stock - $1 WHERE id = $2`
   - Khóa tài khoản: `UPDATE users SET status = 'locked' WHERE id = $1`
4. **Delete (Xóa an toàn):**
   - Xóa chi nhánh phụ: `DELETE FROM branches WHERE id = $1 AND id != 'branch_main'`
   - Xóa tài khoản nhân viên: `DELETE FROM users WHERE id = $1 AND id != 'user_admin'`
