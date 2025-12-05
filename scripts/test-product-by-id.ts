/**
 * Test getProductById function for QR code workflow
 * Run with: npx tsx scripts/test-product-by-id.ts
 */

import { getProductById } from '../lib/products';

async function testProductById() {
  console.log('🔍 Testing getProductById for QR code workflow...\n');

  // Test cases: different ID formats
  const testIds = ['1', 'ca-phe-arabica', 'sp001', 'nonexistent'];

  for (const id of testIds) {
    console.log(`📦 Testing ID: "${id}"`);

    try {
      const product = await getProductById(id);

      if (product) {
        console.log(`✅ Found product:`);
        console.log(`   - Name: ${product.name}`);
        console.log(`   - Team: ${product.team}`);
        console.log(`   - Price: ${product.price} ${product.currency}`);
        console.log(`   - URL: /product/${id}`);
      } else {
        console.log(`❌ Product not found (will show 404)`);
      }
    } catch (error) {
      console.error(`❌ Error fetching product:`, error);
    }

    console.log('');
  }

  console.log('✅ Test completed!');
  console.log('\n📝 QR Code Workflow:');
  console.log('1. Tạo QR code với URL: https://yourdomain.com/product/{id}');
  console.log('2. In QR code (ID cố định, không cần in lại)');
  console.log('3. Thay đổi dữ liệu trên Google Sheets bất cứ lúc nào');
  console.log('4. Website tự động cập nhật sau 5 phút (hoặc ngay nếu restart)');
}

testProductById();
