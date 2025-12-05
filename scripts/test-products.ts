/**
 * Test script to verify product parsing from Sheets
 * Run with: npx tsx scripts/test-products.ts
 */

import { getProducts } from '../lib/products';

async function testProducts() {
  console.log('🔍 Testing product data parsing...\n');

  try {
    console.log('📦 Fetching products...');
    const products = await getProducts();
    console.log(`✅ Found ${products.length} products\n`);

    if (products.length === 0) {
      console.warn('⚠️  No products found. Check your Sheets data.');
      return;
    }

    // Display first product details
    const first = products[0];
    console.log('📝 First product details:');
    console.log('  ID:', first.id);
    console.log('  Name:', first.name);
    console.log('  Team:', first.team);
    console.log('  Category:', first.category);
    console.log('  Price:', first.price, first.currency);
    console.log('  Tags:', first.tags);
    console.log('  Description length:', first.description.length, 'chars');

    console.log('\n📸 Media structure:');
    console.log('  Main images:', first.media.mediaMain.images.length);
    console.log('  Main videos:', first.media.mediaMain.videos.length);
    console.log('  Usage images:', first.media.mediaCachSuDung?.images.length || 0);
    console.log('  Usage videos:', first.media.mediaCachSuDung?.videos.length || 0);
    console.log('  Production images:', first.media.mediaSanXuat?.images.length || 0);
    console.log('  Production videos:', first.media.mediaSanXuat?.videos.length || 0);

    // Sample first image/video URL if available
    if (first.media.mediaMain.images.length > 0) {
      console.log(
        '\n🖼️  Sample image URL:',
        first.media.mediaMain.images[0].substring(0, 60) + '...'
      );
    }
    if (first.media.mediaMain.videos.length > 0) {
      console.log('🎥 Sample video URL:', first.media.mediaMain.videos[0].substring(0, 60) + '...');
    }

    console.log('\n✅ Product parsing test passed!');
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

testProducts();
