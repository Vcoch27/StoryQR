/**
 * Test script to verify Google Sheets integration
 * Run with: npx tsx scripts/test-sheets.ts
 */

import { fetchWebsiteData, fetchVendors } from '../lib/sheets';

async function testSheets() {
  console.log('🔍 Testing Google Sheets integration...\n');

  try {
    // Test WebsiteData fetch
    console.log('📊 Fetching WebsiteData sheet...');
    const websiteData = await fetchWebsiteData(false); // Don't filter for testing
    console.log(`✅ Found ${websiteData.length} rows in WebsiteData`);

    if (websiteData.length > 0) {
      console.log('📝 First row sample:');
      console.log(JSON.stringify(websiteData[0], null, 2));
      console.log('\n📝 Column names:', Object.keys(websiteData[0]));
    }

    // Test Vendors fetch
    console.log('\n📊 Fetching Vendors sheet...');
    const vendors = await fetchVendors();
    console.log(`✅ Found ${vendors.length} rows in Vendors`);

    if (vendors.length > 0) {
      console.log('📝 First vendor sample:');
      console.log(JSON.stringify(vendors[0], null, 2));
    }

    // Test filtering active products
    console.log('\n📊 Fetching active products only...');
    const activeData = await fetchWebsiteData(true);
    console.log(`✅ Found ${activeData.length} active products`);

    console.log('\n✅ All tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

testSheets();
