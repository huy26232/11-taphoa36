/**
 * Vercel Serverless API Handler - Tạp Hóa 36
 * Kết nối đám mây trực tiếp tới Aiven PostgreSQL
 * Dự án: Lập Trình Web - Trường ĐH Giao Thông Vận Tải TP.HCM (UTH)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
let pg = null;
try {
  pg = require('pg');
} catch (e) {
  // pg might be lazy-loaded
}

// Cấu hình Aiven PostgreSQL từ Biến môi trường Vercel
const AIVEN_CONFIG = {
  connectionString: process.env.DATABASE_URL || undefined,
  host: process.env.PGHOST || 'pg-39a2d9d3-taphoa36.g.aivencloud.com',
  port: Number(process.env.PGPORT) || 12023,
  user: process.env.PGUSER || 'avnadmin',
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE || 'defaultdb',
  ssl: { rejectUnauthorized: false }
};

let pool = null;
function getPool() {
  if (!pool && pg && (process.env.DATABASE_URL || process.env.PGPASSWORD)) {
    pool = new pg.Pool(AIVEN_CONFIG);
  }
  return pool;
}

function hashPassword(pass) {
  return crypto.createHash('sha256').update(pass + '_taphoa36_uth_salt').digest('hex');
}

function readLocalDb() {
  const filePath = path.join(process.cwd(), 'data', 'taphoa36_db.json');
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  }
  return { products: [], orders: [], branches: [], users: [] };
}

module.exports = async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const url = req.url || '';
  const method = req.method;

  // 1. Health check
  if (url === '/api/health' || url.startsWith('/api/health')) {
    res.status(200).json({
      status: 'ok',
      platform: 'Vercel Serverless',
      database: 'Aiven PostgreSQL Cloud',
      app: 'TapHoa36 Cloud API',
      university: 'Trường ĐH Giao Thông Vận Tải TP.HCM - UTH',
      student: 'Trần Ngọc Lâm - MSSV: 034206001749',
      timestamp: new Date().toISOString()
    });
    return;
  }

  // 2. Products
  if (url === '/api/products' || url.startsWith('/api/products')) {
    if (method === 'GET') {
      try {
        const p = getPool();
        if (p) {
          const result = await p.query('SELECT * FROM products ORDER BY name ASC;');
          if (result.rows && result.rows.length > 0) {
            const mapped = result.rows.map(r => ({
              id: r.id,
              name: r.name,
              barcode: r.barcode,
              category: r.category,
              costPrice: Number(r.cost_price),
              price: Number(r.price),
              stock: Number(r.stock),
              unit: r.unit,
              expiryDays: r.expiry_days,
              branchId: r.branch_id,
              image: r.image_url
            }));
            res.status(200).json(mapped);
            return;
          }
        }
      } catch (err) {
        console.error('PostgreSQL query error, fallback to JSON:', err.message);
      }
      const localDb = readLocalDb();
      res.status(200).json(localDb.products || []);
      return;
    }
  }

  // 3. Branches
  if (url === '/api/branches' || url.startsWith('/api/branches')) {
    if (method === 'GET') {
      try {
        const p = getPool();
        if (p) {
          const result = await p.query('SELECT * FROM branches ORDER BY created_at ASC;');
          if (result.rows && result.rows.length > 0) {
            res.status(200).json(result.rows);
            return;
          }
        }
      } catch (err) {}
      const localDb = readLocalDb();
      res.status(200).json(localDb.branches || []);
      return;
    }
  }

  // 4. Orders
  if (url === '/api/orders' || url.startsWith('/api/orders')) {
    if (method === 'GET') {
      try {
        const p = getPool();
        if (p) {
          const result = await p.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 50;');
          res.status(200).json(result.rows);
          return;
        }
      } catch (err) {}
      const localDb = readLocalDb();
      res.status(200).json(localDb.orders || []);
      return;
    }
    if (method === 'POST') {
      const body = req.body || {};
      const orderId = body.id || ('ORD_' + Date.now());
      try {
        const p = getPool();
        if (p) {
          await p.query(
            'INSERT INTO orders (id, code, branch_id, customer_phone, customer_name, total_amount, payment_method, status, items) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
            [orderId, orderId, body.branchId || 'branch_main', body.customerPhone || '', body.customerName || '', Number(body.total) || 0, body.paymentMethod || 'CASH', 'COMPLETED', JSON.stringify(body.items || [])]
          );
        }
      } catch (err) {}
      res.status(201).json({ success: true, orderId, message: 'Đã lưu hóa đơn thành công' });
      return;
    }
  }

  // 5. Auth Login
  if (url === '/api/auth/login' || url.startsWith('/api/auth/login')) {
    const { username, password } = req.body || {};
    if (!username || !password) {
      res.status(400).json({ success: false, message: 'Vui lòng nhập tài khoản và mật khẩu' });
      return;
    }
    const hashed = hashPassword(password);
    try {
      const p = getPool();
      if (p) {
        const result = await p.query('SELECT * FROM users WHERE username = $1;', [username.trim()]);
        if (result.rows.length > 0) {
          const user = result.rows[0];
          if (user.password_hash === hashed || user.password_hash === password) {
            const token = 'token_' + Buffer.from(user.username + ':' + Date.now()).toString('base64');
            res.status(200).json({
              success: true,
              token,
              user: {
                id: user.id,
                username: user.username,
                fullName: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                status: user.status
              }
            });
            return;
          }
        }
      }
    } catch (err) {}

    // Fallback local DB
    const localDb = readLocalDb();
    const user = (localDb.users || []).find(u => u.username === username.trim());
    if (user && (user.passwordHash === hashed || user.password === password)) {
      const token = 'token_' + Buffer.from(user.username + ':' + Date.now()).toString('base64');
      const safe = { ...user };
      delete safe.passwordHash;
      res.status(200).json({ success: true, token, user: safe });
      return;
    }

    res.status(401).json({ success: false, message: 'Sai tên đăng nhập hoặc mật khẩu' });
    return;
  }

  // 6. Users List
  if (url === '/api/users' || url.startsWith('/api/users')) {
    try {
      const p = getPool();
      if (p) {
        const result = await p.query('SELECT id, username, full_name, email, phone, role, status, created_at FROM users ORDER BY created_at ASC;');
        res.status(200).json(result.rows);
        return;
      }
    } catch (err) {}
    const localDb = readLocalDb();
    const safeUsers = (localDb.users || []).map(u => {
      const c = { ...u };
      delete c.passwordHash;
      return c;
    });
    res.status(200).json(safeUsers);
    return;
  }

  // Default fallback
  res.status(200).json({ success: true, message: 'TapHoa36 Cloud API Online' });
};
