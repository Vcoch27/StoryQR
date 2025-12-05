/**
 * Test Google Drive URL conversion
 */

// Test function
function convertGoogleDriveUrl(url: string): string {
  if (!url || !url.includes('drive.google.com')) {
    return url;
  }

  let fileId = '';

  // Format: /file/d/{FILE_ID}/...
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) {
    fileId = fileMatch[1];
  }

  // Format: ?id={FILE_ID} or &id={FILE_ID}
  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (!fileId && idMatch) {
    fileId = idMatch[1];
  }

  if (!fileId) {
    console.warn('Could not extract file ID from Google Drive URL:', url);
    return url;
  }

  return `https://drive.google.com/uc?export=view&id=${fileId}`;
}

console.log('🧪 Testing Google Drive URL Conversion\n');

const testUrls = [
  'https://drive.google.com/file/d/1moGw82_gJOn_cLkDq4t6B_iP0re5WqpR/preview',
  'https://drive.google.com/uc?export=view&id=1yYiMeCXwgkIiF_9uw2_YRe8HcfgZ55nZ',
  'https://drive.google.com/file/d/1ABC123xyz/view',
  'https://drive.google.com/open?id=1XYZ789abc',
  'https://res.cloudinary.com/demo/image/upload/sample.jpg', // Non-Drive URL
];

testUrls.forEach((url, idx) => {
  const converted = convertGoogleDriveUrl(url);
  console.log(`Test ${idx + 1}:`);
  console.log('  Input:  ', url);
  console.log('  Output: ', converted);
  console.log('');
});

console.log('✅ Conversion test complete!\n');
console.log('📝 Format for Google Drive:');
console.log('   Images: https://drive.google.com/uc?export=view&id={FILE_ID}');
console.log('   Videos: Same format - browser will stream automatically');
