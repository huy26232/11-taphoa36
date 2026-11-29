# SƠ ĐỒ PIPELINE CHO MỌI CHỨC NĂNG - TẠP HÓA 36 (UTH)

Tài liệu thiết kế kiến trúc trực quan quy trình nghiệp vụ hệ thống.

---

## 1. Pipeline Bán Hàng Trực Tuyến & Thanh Toán VietQR (Online Store)

```mermaid
flowchart TD
    A["Khách hàng vào Store"] --> B["Tìm kiếm giọng nói / Duyệt danh mục"]
    B --> C["Thêm sản phẩm vào Giỏ hàng"]
    C --> D{"Tổng tiền >= 200.000đ?"}
    D -- Có --> E["Áp dụng miễn phí vận chuyển (Freeship)"]
    D -- Không --> F["Tính phí vận chuyển chuẩn"]
    E --> G["Mở Modal Thanh toán 1 bước"]
    F --> G
    G --> H{"Phương thức thanh toán"}
    H -- VietQR --> I["Sinh mã VietQR NAPAS 247 động"]
    H -- Tiền mặt COD --> J["Ghi nhận đơn hàng COD"]
    I --> K["Khách quét mã thanh toán"]
    K --> L["Lưu đơn hàng vào Aiven PostgreSQL"]
    J --> L
    L --> M["Trừ tồn kho & Đồng bộ BroadcastChannel đa tab"]
```

---

## 2. Pipeline Bán Hàng Tại Quầy POS & Cân Điện Tử F6/F7/F8

```mermaid
sequenceDiagram
    autonumber
    actor ThuNgan as Thu Ngân POS
    participant POS as Giao Diện POS (pos.html)
    participant Core as TapHoaCore Engine
    participant DB as Aiven PostgreSQL
    participant Printer as Máy In Nhiệt K80

    ThuNgan->>POS: Quét mã vạch (Barcode Scanner / Phím F1)
    POS->>Core: Bóc tách mã vạch (GS1 cân điện tử tiền tố 20/21)
    Core-->>POS: Trả về thông tin SP & Trọng lượng
    POS->>POS: Thêm vào Giỏ hàng & Tính tổng tiền
    ThuNgan->>POS: Nhập tiền khách đưa
    POS->>POS: Tính tiền thối tức thời
    ThuNgan->>POS: Bấm Thanh Toán (Phím F4)
    POS->>DB: POST /api/orders (Lưu hóa đơn & trừ kho)
    DB-->>POS: 201 Created (Mã hóa đơn)
    POS->>Printer: window.print() (Mẫu hóa đơn K80 80mm UTH)
    POS->>Core: Phát sự kiện PRODUCT_STOCK_CHANGED
```

---

## 3. Pipeline Nhập Hàng Nhà Cung Cấp (PO) & Tính Giá Vốn

```mermaid
flowchart LR
    A["Tạo đơn PO"] --> B["Chọn Nhà cung cấp"]
    B --> C["Chọn sản phẩm & Số lượng nhập"]
    C --> D["Xác nhận Nhập kho"]
    D --> E["Tính Giá vốn bình quân: (Tồn cũ * Giá cũ + Nhập mới * Giá mới) / Tổng tồn"]
    E --> F["Cập nhật Tồn kho mới vào CSDL"]
    F --> G["Tự động tạo Phiếu Chi trong Sổ Quỹ"]
```

---

## 4. Pipeline Xác Thực & Phân Quyền Người Dùng (RBAC)

```mermaid
flowchart TD
    User["Người dùng"] --> Login["POST /api/auth/login"]
    Login --> AuthCheck{"Xác thực mật khẩu (SHA-256 Salt)"}
    AuthCheck -- Sai --> Deny["Trả về 401 Unauthorized"]
    AuthCheck -- Đúng --> Token["Cấp Bearer Token & Gán vai trò (Role)"]
    Token --> RoleDecision{"Phân Quyền"}
    RoleDecision -- admin --> AdminAccess["Quyền Quản Trị Tối Cao: Toàn quyền hệ thống"]
    RoleDecision -- cashier --> POSAccess["Quyền Thu Ngân: Bán hàng POS, Không được sửa/xóa SP"]
    RoleDecision -- warehouse --> StockAccess["Quyền Thủ Kho: Quản lý kho, Nhập hàng PO, Không xem báo cáo lãi"]
    RoleDecision -- customer --> StoreAccess["Quyền Khách Hàng: Chỉ mua hàng Store, Ẩn nút Admin/POS"]
```
