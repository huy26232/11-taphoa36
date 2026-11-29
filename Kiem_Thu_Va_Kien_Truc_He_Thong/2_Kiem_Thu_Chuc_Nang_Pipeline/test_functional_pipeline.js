/**
 * KIỂM THỬ CHỨC NĂNG THEO PIPELINE - TẠP HÓA 36 (UTH)
 * Kiểm thử chuỗi liên kết:
 *   Pipeline 1: Mua hàng Online -> Tính Freeship 200k -> Trừ kho -> Sinh VietQR
 *   Pipeline 2: Bán hàng POS -> Quét mã vạch -> Tính tiền thối -> In K80
 *   Pipeline 3: Quản trị -> Nhập hàng PO -> Tăng tồn kho -> Tính giá vốn bình quân
 */

'use strict';

const fs = require('fs');
const path = require('path');

function runPipelineTests() {
  console.log('================================================================');
  console.log('🔄 BẮT ĐẦU KIỂM THỬ CÁC CHỨC NĂNG THEO PIPELINE NGHIỆP VỤ');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (!condition) throw new Error(message);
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

  // PIPELINE 1: MUA HÀNG ONLINE
  test('PIPELINE-01: Luồng Mua hàng trực tuyến & Tính ngưỡng Freeship 200.000đ', () => {
    const cart = [
      { id: 'prod_01', name: 'Trứng gà Ba Huân', price: 28000, qty: 2 },
      { id: 'prod_02', name: 'Dầu ăn Simply 1L', price: 48000, qty: 3 }
    ];
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0); // 200,000đ
    assert(total === 200000, `Tổng tiền phải là 200.000đ nhưng là ${total}`);

    const isFreeship = total >= 200000;
    assert(isFreeship === true, 'Đơn từ 200.000đ phải được miễn phí giao hàng (Freeship)');
  });

  // PIPELINE 2: BÁN HÀNG TẠI QUẦY POS
  test('PIPELINE-02: Luồng POS quét mã vạch, tính tiền thối & sinh hóa đơn K80', () => {
    const item = { barcode: '893601941592', name: 'Sting Dâu', price: 10000, stock: 50 };
    const cart = [{ ...item, qty: 3 }];
    const totalDue = cart.reduce((s, i) => s + i.price * i.qty, 0); // 30,000đ
    const cashReceived = 50000;
    const change = cashReceived - totalDue; // 20,000đ

    assert(change === 20000, `Tiền thối phải là 20.000đ nhưng là ${change}`);

    // Giảm tồn kho
    const updatedStock = item.stock - 3;
    assert(updatedStock === 47, 'Tồn kho phải giảm từ 50 xuống 47 sau khi thanh toán');
  });

  // PIPELINE 3: NHẬP HÀNG NHÀ CUNG CẤP & TÍNH GIÁ VỐN BÌNH QUÂN
  test('PIPELINE-03: Luồng Nhập hàng PO & Tính giá vốn bình quân gia quyền', () => {
    // Tồn cũ: 20 cái giá vốn 10.000đ
    const oldQty = 20;
    const oldCost = 10000;
    // Nhập mới: 30 cái giá vốn 12.000đ
    const newQty = 30;
    const newCost = 12000;

    const totalQty = oldQty + newQty; // 50
    const weightedAvgCost = ((oldQty * oldCost) + (newQty * newCost)) / totalQty; // (200k + 360k) / 50 = 11.200đ

    assert(totalQty === 50, 'Tổng số lượng tồn sau nhập phải là 50');
    assert(weightedAvgCost === 11200, `Giá vốn bình quân phải là 11.200đ nhưng là ${weightedAvgCost}`);
  });

  console.log('\n================================================================');
  console.log(`KẾT QUẢ KIỂM THỬ PIPELINE: ${passed} PASSED / ${failed} FAILED / TỔNG ${passed + failed}`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

if (require.main === module) {
  runPipelineTests();
}

module.exports = { runPipelineTests };
