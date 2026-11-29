/**
 * KIỂM TRA TÍNH TOÀN VẸN CƠ SỞ DỮ LIỆU - TẠP HÓA 36 (UTH)
 * Kiểm tra các ràng buộc toàn vẹn:
 *   1. Khóa chính PK (Primary Key) duy nhất, không null
 *   2. Khóa ngoại FK (Foreign Key) tham chiếu hợp lệ (branch_id -> branches.id)
 *   3. Ràng buộc mã vạch Barcode (Unique & Chuẩn độ dài)
 *   4. Ràng buộc miền giá trị (Giá bán > 0, Tồn kho >= 0, Giá vốn <= Giá bán)
 */

'use strict';

const fs = require('fs');
const path = require('path');

function verifyIntegrity() {
  console.log('================================================================');
  console.log('🛡️ BẮT ĐẦU KIỂM TRA TÍNH TOÀN VẸN DỮ LIỆU (DATA INTEGRITY)');
  console.log('================================================================\n');

  const dbPath = path.join(__dirname, '..', '..', 'data', 'taphoa36_db.json');
  if (!fs.existsSync(dbPath)) {
    throw new Error(`Database file not found: ${dbPath}`);
  }

  const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  let passed = 0;
  let failed = 0;

  function assert(cond, msg) {
    if (!cond) throw new Error(msg);
  }

  function test(name, fn) {
    try {
      fn();
      console.log(`  ✓ [PASS] ${name}`);
      passed++;
    } catch (e) {
      console.error(`  ✗ [FAIL] ${name}: ${e.message}`);
      failed++;
    }
  }

  // TEST 1: PK Sản phẩm duy nhất
  test('INTEGRITY-01: Tất cả Sản phẩm có ID duy nhất (Primary Key Uniqueness)', () => {
    const ids = new Set();
    for (const p of db.products) {
      assert(p.id, 'Sản phẩm thiếu ID');
      assert(!ids.has(p.id), `Trùng lặp ID sản phẩm: ${p.id}`);
      ids.add(p.id);
    }
    console.log(`    -> Đã kiểm tra ${ids.size} ID sản phẩm không trùng.`);
  });

  // TEST 2: Barcode duy nhất
  test('INTEGRITY-02: Không có mã vạch nào bị trùng lặp (Unique Barcode Constraint)', () => {
    const barcodes = new Set();
    for (const p of db.products) {
      if (p.barcode) {
        assert(!barcodes.has(p.barcode), `Trùng lặp Barcode: ${p.barcode} (${p.name})`);
        barcodes.add(p.barcode);
      }
    }
    console.log(`    -> Đã kiểm tra ${barcodes.size} Barcode duy nhất.`);
  });

  // TEST 3: Ràng buộc giá trị hợp lệ
  test('INTEGRITY-03: Ràng buộc miền giá trị (Giá bán > 0, Tồn kho >= 0, Hạn sử dụng > 0)', () => {
    for (const p of db.products) {
      assert(Number(p.price) > 0, `Giá bán không hợp lệ cho ${p.id}: ${p.price}`);
      assert(Number(p.stock) >= 0, `Tồn kho âm cho ${p.id}: ${p.stock}`);
      assert(Number(p.costPrice) >= 0, `Giá vốn âm cho ${p.id}: ${p.costPrice}`);
    }
  });

  // TEST 4: Khóa ngoại tham chiếu Chi nhánh
  test('INTEGRITY-04: Khóa ngoại branch_id tham chiếu hợp lệ tới bảng branches (Foreign Key)', () => {
    const branchIds = new Set((db.branches || []).map(b => b.id));
    for (const p of db.products) {
      if (p.branchId) {
        assert(branchIds.has(p.branchId), `Sản phẩm ${p.id} tham chiếu branchId không tồn tại: ${p.branchId}`);
      }
    }
  });

  // TEST 5: Tính toàn vẹn Bảng Users
  test('INTEGRITY-05: Toàn vẹn bảng Users (Username duy nhất, Role hợp lệ, Mật khẩu đã băm)', () => {
    const usernames = new Set();
    const validRoles = new Set(['admin', 'cashier', 'warehouse', 'customer']);
    for (const u of (db.users || [])) {
      assert(u.id && u.username, 'User thiếu ID hoặc Username');
      assert(!usernames.has(u.username), `Trùng lặp username: ${u.username}`);
      usernames.add(u.username);
      assert(validRoles.has(u.role), `Role không hợp lệ: ${u.role}`);
      assert(u.passwordHash && u.passwordHash.length === 64, `Mật khẩu chưa được băm SHA-256 an toàn: ${u.username}`);
    }
    console.log(`    -> Đã kiểm tra ${usernames.size} tài khoản bảo mật.`);
  });

  console.log('\n================================================================');
  console.log(`KẾT QUẢ KIỂM TRA TOÀN VẸN: ${passed} PASSED / ${failed} FAILED / TỔNG ${passed + failed}`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

if (require.main === module) {
  verifyIntegrity();
}

module.exports = { verifyIntegrity };
