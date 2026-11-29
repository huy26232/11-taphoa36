/**
 * THƯ VIỆN KIỂM SOÁT VÀ XÁC THỰC DỮ LIỆU ĐẦU VÀO (INPUT VALIDATION & SANITIZATION)
 * Dự án: Tạp Hóa 36 (UTH)
 * Tác giả: Trần Ngọc Lâm - Nhóm 11
 */

'use strict';

const InputValidator = {
  // 1. Khử mã độc XSS (Cross-Site Scripting)
  sanitizeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  },

  // 2. Chống tiêm mã độc SQL Injection
  sanitizeSqlParam(str) {
    if (typeof str !== 'string') return '';
    // Loại bỏ ký tự quote độc hại và ký tự điều khiển
    return str.replace(/['";\\]/g, '').trim();
  },

  // 3. Xác thực số điện thoại Việt Nam (10 chữ số, đầu số hợp lệ)
  validatePhoneNumber(phone) {
    if (!phone) return false;
    const cleanPhone = String(phone).replace(/[\s.-]/g, '');
    const phoneRegex = /^(0|84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-9]|9[0-9])[0-9]{7}$/;
    return phoneRegex.test(cleanPhone);
  },

  // 4. Xác thực mã vạch Barcode (EAN-13, EAN-8, Code 128, GS1 Scale)
  validateBarcode(barcode) {
    if (!barcode) return false;
    const clean = String(barcode).trim();
    // Chấp nhận chuỗi số từ 6 đến 18 ký tự hoặc mã nội bộ SP00...
    if (/^[0-9]{6,18}$/.test(clean)) return true;
    if (/^[A-Za-z0-9_-]{3,20}$/.test(clean)) return true;
    return false;
  },

  // 5. Xác thực số tiền hợp lệ (tiền VND là số nguyên dương)
  validateMoney(amount) {
    const num = Number(amount);
    return !isNaN(num) && Number.isFinite(num) && num >= 0 && Math.floor(num) === num;
  },

  // 6. Xác thực danh sách món hàng trong hóa đơn
  validateOrderItems(items) {
    if (!Array.isArray(items) || items.length === 0) return { valid: false, error: 'Hóa đơn phải chứa ít nhất 1 món hàng' };
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.name || typeof item.name !== 'string') return { valid: false, error: `Món thứ ${i+1} thiếu tên sản phẩm` };
      if (!this.validateMoney(item.price)) return { valid: false, error: `Món ${item.name} có đơn giá không hợp lệ` };
      const qty = Number(item.quantity || item.qty);
      if (!Number.isFinite(qty) || qty <= 0) return { valid: false, error: `Món ${item.name} có số lượng không hợp lệ (${qty})` };
    }
    return { valid: true };
  },

  // 7. Xác thực độ mạnh mật khẩu
  validatePasswordStrength(password) {
    if (!password || typeof password !== 'string') return { valid: false, message: 'Mật khẩu không được để trống' };
    if (password.length < 6) return { valid: false, message: 'Mật khẩu phải có độ dài tối thiểu 6 ký tự' };
    return { valid: true };
  }
};

// Chạy test kiểm chứng bộ thư viện xác thực
function runValidationTests() {
  console.log('================================================================');
  console.log('🔒 KIỂM THỬ BỘ KIỂM SOÁT & XÁC THỰC DỮ LIỆU ĐẦU VÀO');
  console.log('================================================================\n');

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

  test('VAL-01: Khử sạch mã độc XSS script trong tên khách hàng', () => {
    const malicious = '<script>alert("Hacked")</script>';
    const safe = InputValidator.sanitizeHtml(malicious);
    assert(!safe.includes('<script>'), 'Phải khử sạch thẻ script');
    assert(safe.includes('&lt;script&gt;'), 'Phải mã hóa sang thực thể HTML');
  });

  test('VAL-02: Khử ký tự phá vỡ truy vấn SQL Injection', () => {
    const sqlInjection = "admin' OR '1'='1; DROP TABLE users; --";
    const safeSql = InputValidator.sanitizeSqlParam(sqlInjection);
    assert(!safeSql.includes("'"), 'Phải loại bỏ dấu nháy đơn');
    assert(!safeSql.includes(";"), 'Phải loại bỏ dấu chấm phẩy');
  });

  test('VAL-03: Xác thực số điện thoại di động Việt Nam chuẩn', () => {
    assert(InputValidator.validatePhoneNumber('0901234567') === true, '0901234567 là số hợp lệ');
    assert(InputValidator.validatePhoneNumber('0342060017') === true, '0342060017 là số hợp lệ');
    assert(InputValidator.validatePhoneNumber('12345') === false, '12345 phải bị từ chối');
    assert(InputValidator.validatePhoneNumber('abcdefghij') === false, 'Chữ cái phải bị từ chối');
  });

  test('VAL-04: Xác thực mã vạch Barcode hợp lệ và từ chối chuỗi rỗng', () => {
    assert(InputValidator.validateBarcode('893601111001') === true, 'EAN-13 hợp lệ');
    assert(InputValidator.validateBarcode('2012345005001') === true, 'Mã cân điện tử hợp lệ');
    assert(InputValidator.validateBarcode('') === false, 'Mã rỗng phải bị từ chối');
  });

  test('VAL-05: Xác thực giỏ hàng hợp lệ, phát hiện và từ chối số lượng âm', () => {
    const validItems = [{ name: 'Sting Dâu', price: 10000, quantity: 2 }];
    const invalidItems = [{ name: 'Sting Dâu', price: 10000, quantity: -5 }];
    assert(InputValidator.validateOrderItems(validItems).valid === true, 'Giỏ hàng đúng');
    assert(InputValidator.validateOrderItems(invalidItems).valid === false, 'Phải chặn số lượng âm');
  });

  console.log('\n================================================================');
  console.log(`KẾT QUẢ KIỂM THỬ XÁC THỰC: ${passed} PASSED / ${failed} FAILED / TỔNG ${passed + failed}`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

if (require.main === module) {
  runValidationTests();
}

module.exports = { InputValidator, runValidationTests };
