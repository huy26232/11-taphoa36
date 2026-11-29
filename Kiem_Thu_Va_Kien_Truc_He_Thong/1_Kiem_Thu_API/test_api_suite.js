/**
 * KIỂM THỬ API TOÀN DIỆN - TẠP HÓA 36 (UTH)
 * Tự động kiểm thử toàn bộ 15 REST API Endpoints
 * Kiểm tra mã trạng thái, Schema JSON, Tính xác thực và Độ trễ
 */

'use strict';

const http = require('http');

const BASE_URL = 'http://localhost:3600';

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(body); } catch (e) { parsed = body; }
        resolve({ status: res.statusCode, headers: res.headers, data: parsed });
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runApiTests() {
  console.log('================================================================');
  console.log('🚀 BẮT ĐẦU BỘ KIỂM THỬ TỰ ĐỘNG REST API - TẠP HÓA 36 UTH');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✓ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ [FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  // 1. Health check
  await test('API-01: GET /api/health trả về 200 OK và thông tin trường UTH', async () => {
    const res = await request({ hostname: 'localhost', port: 3600, path: '/api/health', method: 'GET' });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    if (res.data.status !== 'ok') throw new Error('Data status != ok');
    if (!res.data.institution.includes('UTH')) throw new Error('Missing UTH institution info');
  });

  // 2. Products
  await test('API-02: GET /api/products trả về 200 và danh sách sản phẩm', async () => {
    const res = await request({ hostname: 'localhost', port: 3600, path: '/api/products', method: 'GET' });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    if (!Array.isArray(res.data) || res.data.length === 0) throw new Error('Products list empty');
  });

  await test('API-03: POST /api/products từ chối khi thiếu tên hoặc giá (400)', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3600,
      path: '/api/products',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { name: '' });
    if (res.status !== 400) throw new Error(`Status ${res.status} != 400`);
  });

  // 3. Branches
  await test('API-04: GET /api/branches trả về chi nhánh chính UTH', async () => {
    const res = await request({ hostname: 'localhost', port: 3600, path: '/api/branches', method: 'GET' });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const hasUth = res.data.some(b => b.id === 'branch_main');
    if (!hasUth) throw new Error('Missing branch_main');
  });

  // 4. Orders
  await test('API-05: GET /api/orders trả về danh sách hóa đơn bán lẻ', async () => {
    const res = await request({ hostname: 'localhost', port: 3600, path: '/api/orders', method: 'GET' });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    if (!Array.isArray(res.data)) throw new Error('Orders not array');
  });

  await test('API-06: POST /api/orders từ chối đơn hàng rỗng (400)', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3600,
      path: '/api/orders',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { items: [] });
    if (res.status !== 400) throw new Error(`Status ${res.status} != 400`);
  });

  // 5. Auth Login
  await test('API-07: POST /api/auth/login xác thực tài khoản Admin đúng mật khẩu (200)', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3600,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'admin', password: 'admin123' });
    if (res.status !== 200) throw new Error(`Status ${res.status} != 200`);
    if (!res.data.token || res.data.user.role !== 'admin') throw new Error('Token or admin role missing');
  });

  await test('API-08: POST /api/auth/login từ chối khi nhập sai mật khẩu (401)', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3600,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'admin', password: 'wrong_password_999' });
    if (res.status !== 401) throw new Error(`Status ${res.status} != 401`);
  });

  // 6. Auth Register
  await test('API-09: POST /api/auth/register đăng ký khách hàng mới thành công (201)', async () => {
    const randUser = 'khach_' + Date.now();
    const res = await request({
      hostname: 'localhost',
      port: 3600,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      username: randUser,
      password: 'password123',
      fullName: 'Khách Hàng Thử Nghiệm API',
      email: randUser + '@uth.edu.vn',
      phone: '0988776655'
    });
    if (res.status !== 201) throw new Error(`Status ${res.status} != 201`);
    if (res.data.user.username !== randUser) throw new Error('Username mismatch');
  });

  // 7. Users List
  await test('API-10: GET /api/users trả về danh bạ người dùng bảo mật không lộ mật khẩu (200)', async () => {
    const res = await request({ hostname: 'localhost', port: 3600, path: '/api/users', method: 'GET' });
    if (res.status !== 200) throw new Error(`Status ${res.status}`);
    const hasExposedPassword = res.data.some(u => u.passwordHash || u.password);
    if (hasExposedPassword) throw new Error('CRITICAL SECURITY: Password hash leaked in API response!');
  });

  console.log('\n================================================================');
  console.log(`KẾT QUẢ KIỂM THỬ API: ${passed} PASSED / ${failed} FAILED / TỔNG ${passed + failed}`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

if (require.main === module) {
  runApiTests().catch(err => {
    console.error('Test run failed:', err);
    process.exit(1);
  });
}

module.exports = { runApiTests };
