/**
 * Test script to verify full product data including vendor
 */

import { getProductById } from '../lib/products';

async function testFullProduct() {
  console.log('🔍 Testing full product data with vendor info...\n');

  try {
    const product = await getProductById('1');

    if (!product) {
      console.log('❌ Product not found');
      return;
    }

    console.log('✅ Product found!\n');
    console.log('📦 Product Details:');
    console.log('  ID:', product.id);
    console.log('  Vendor ID:', product.vendor_id);
    console.log('  Slug:', product.slug);
    console.log('  Name:', product.name);
    console.log('  Team:', product.team);
    console.log('  Category:', product.category);
    console.log('  Status:', product.status);
    console.log('  Price:', product.price, product.currency);
    console.log('  Tags:', product.tags);
    console.log('  Short Desc:', product.short_desc);
    console.log('  Detail Desc:', product.detail_desc.substring(0, 50) + '...');

    console.log('\n👤 Vendor Information:');
    if (product.vendor) {
      console.log('  Vendor ID:', product.vendor.vendor_id);
      console.log('  Team:', product.vendor.team);
      console.log('  Contact:', product.vendor.contact_name);
      console.log('  Phone:', product.vendor.phone);
      console.log('  Email:', product.vendor.email);
      console.log('  Address:', product.vendor.address);
      console.log('  Note:', product.vendor.note);
    } else {
      console.log('  ⚠️  No vendor information found');
    }

    console.log('\n📸 Media Summary:');
    console.log('  Main images:', product.media.mediaMain.images.length);
    console.log('  Main videos:', product.media.mediaMain.videos.length);
    console.log('  Usage images:', product.media.mediaCachSuDung?.images.length || 0);
    console.log('  Usage videos:', product.media.mediaCachSuDung?.videos.length || 0);
    console.log('  Production images:', product.media.mediaSanXuat?.images.length || 0);
    console.log('  Production videos:', product.media.mediaSanXuat?.videos.length || 0);

    console.log('\n✅ Full product test passed!');
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

testFullProduct();
