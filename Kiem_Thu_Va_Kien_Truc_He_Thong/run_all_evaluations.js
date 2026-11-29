/**
 * MASTER EVALUATION RUNNER - TẠP HÓA 36 (UTH)
 * Chạy toàn bộ các bài kiểm thử: Pipeline, Toàn vẹn CSDL, Kiểm soát đầu vào
 */

'use strict';

const { runPipelineTests } = require('./2_Kiem_Thu_Chuc_Nang_Pipeline/test_functional_pipeline');
const { verifyIntegrity } = require('./6_Kiem_Tra_Tinh_Toan_Ven/test_data_integrity');
const { runValidationTests } = require('./7_Kiem_Soat_Va_Xac_Thuc_Dau_Vao/validator');

console.log('################################################################');
console.log('   BẮT ĐẦU ĐÁNH GIÁ TỔNG THỂ KIẾN TRÚC & KIỂM THỬ TẠP HÓA 36');
console.log('################################################################\n');

try {
  runPipelineTests();
  verifyIntegrity();
  runValidationTests();

  console.log('🎉 TẤT CẢ CÁC BÀI KIỂM THỬ KỸ THUẬT ĐỀU THÀNH CÔNG RỰC RỠ (100% PASS)!');
} catch (err) {
  console.error('❌ CÓ LỖI TRONG QUÁ TRÌNH KIỂM THỬ:', err.message);
  process.exit(1);
}
