import { fetchWebsiteData, fetchVendors, SheetRow } from './sheets';

/**
 * Convert Google Drive URL to direct embeddable format
 * Supports various Google Drive URL formats:
 * - https://drive.google.com/file/d/{FILE_ID}/view
 * - https://drive.google.com/file/d/{FILE_ID}/preview
 * - https://drive.google.com/uc?export=view&id={FILE_ID}
 * - https://drive.google.com/open?id={FILE_ID}
 *
 * For images: Returns thumbnail URL that works reliably
 * For videos: Returns direct link (will be handled by iframe in components)
 */
function convertGoogleDriveUrl(url: string, isVideo: boolean = false): string {
  if (!url || !url.includes('drive.google.com')) {
    return url; // Not a Google Drive URL, return as-is
  }

  // Extract file ID from various Google Drive URL formats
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

  // For images: use thumbnail API with large size (works more reliably than uc?export=view)
  // For videos: keep the file ID in URL format for iframe embedding
  if (isVideo) {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  } else {
    // Use thumbnail API for images - more reliable for direct display
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=w2000`;
  }
}

/**
 * Convert array of media URLs, processing Google Drive links
 */
function convertMediaUrls(urls: string[], isVideo: boolean = false): string[] {
  return urls.map((url) => convertGoogleDriveUrl(url, isVideo));
}

/**
 * Parse media_json string into ProductMedia structure
 */
function parseMediaJSON(mediaJsonStr: string | number | null): ProductMedia {
  const defaultMedia: ProductMedia = {
    mediaMain: { images: [], videos: [] },
    mediaCachSuDung: { images: [], videos: [], description: '' },
    mediaSanXuat: { images: [], videos: [], description: '' },
  };

  if (!mediaJsonStr || typeof mediaJsonStr !== 'string') {
    return defaultMedia;
  }

  try {
    const parsed = JSON.parse(mediaJsonStr);

    return {
      mediaMain: {
        images: Array.isArray(parsed.mediaMain?.images)
          ? convertMediaUrls(parsed.mediaMain.images, false)
          : [],
        videos: Array.isArray(parsed.mediaMain?.videos)
          ? convertMediaUrls(parsed.mediaMain.videos, true)
          : [],
        description: parsed.mediaMain?.description || '',
      },
      mediaCachSuDung: {
        images: Array.isArray(parsed.mediaCachSuDung?.images)
          ? convertMediaUrls(parsed.mediaCachSuDung.images, false)
          : [],
        videos: Array.isArray(parsed.mediaCachSuDung?.videos)
          ? convertMediaUrls(parsed.mediaCachSuDung.videos, true)
          : [],
        description: parsed.mediaCachSuDung?.description || '',
      },
      mediaSanXuat: {
        images: Array.isArray(parsed.mediaSanXuat?.images)
          ? convertMediaUrls(parsed.mediaSanXuat.images, false)
          : [],
        videos: Array.isArray(parsed.mediaSanXuat?.videos)
          ? convertMediaUrls(parsed.mediaSanXuat.videos, true)
          : [],
        description: parsed.mediaSanXuat?.description || '',
      },
    };
  } catch (error) {
    console.error('Failed to parse media_json:', error);
    return defaultMedia;
  }
}

/**
 * Parse tags string into array
 */
function parseTags(tagsStr: string | number | null): string[] {
  if (!tagsStr || typeof tagsStr !== 'string') {
    return [];
  }
  return tagsStr
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

/**
 * Convert SheetRow from Vendors to Vendor object
 */
function rowToVendor(row: SheetRow): Vendor {
  return {
    vendor_id: String(row.vendor_id || row.A || ''),
    team: String(row.team || row.B || ''),
    contact_name: String(row.contact_name || row.C || ''),
    phone: String(row.phone || row.D || ''),
    email: String(row.email || row.E || ''),
    address: String(row.address || row.F || ''),
    note: String(row.note || row.G || ''),
  };
}

/**
 * Convert SheetRow from WebsiteData to Product
 */
function rowToProduct(row: SheetRow, vendorMap?: Map<string, Vendor>): Product {
  const id = String(row.id || row.A || '');
  const vendorId = String(row.vendor_id || row.B || '');
  const slug = String(row.slug || row.C || '');
  const name = String(row.name || row.D || '');
  const team = String(row.team || row.E || '');
  const category = String(row.category || row.F || '');
  const price =
    typeof row.price === 'number' ? row.price : parseFloat(String(row.price || row.G || '0'));
  const currency = String(row.currency || row.H || 'VND');
  const tags = parseTags(row.tags || row.I);
  const shortDesc = String(row.short_desc || row.J || '');
  const detailDesc = String(row.detail_desc || row.K || '');
  const mediaJson = row.media_json || row.L || '';
  const status = String(row.status || row.M || '');
  const logoUrl = String(row.logo || row.N || '');
  const logo = logoUrl ? convertGoogleDriveUrl(logoUrl, false) : undefined;

  const media = parseMediaJSON(mediaJson);
  const vendor = vendorMap?.get(vendorId);

  return {
    id,
    vendor_id: vendorId,
    slug,
    name,
    team: vendor?.team || team,
    description: detailDesc || shortDesc,
    short_desc: shortDesc,
    detail_desc: detailDesc,
    price,
    currency,
    media,
    category,
    tags,
    status,
    logo,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    vendor,
  };
}

/**
 * Fetch all products from Google Sheets
 */
export async function getProducts(): Promise<Product[]> {
  try {
    // Fetch both sheets
    const [websiteData, vendors] = await Promise.all([
      fetchWebsiteData(true), // activeOnly = true
      fetchVendors(),
    ]);

    // Create vendor lookup map
    const vendorMap = new Map<string, Vendor>();
    vendors.forEach((vendorRow) => {
      const vendor = rowToVendor(vendorRow);
      if (vendor.vendor_id) {
        vendorMap.set(vendor.vendor_id, vendor);
      }
    });

    // Convert rows to products with vendor join
    const products = websiteData
      .filter((row) => {
        const id = row.id || row.A;
        const name = row.name || row.D;
        return id && name;
      })
      .map((row) => rowToProduct(row, vendorMap));

    return products;
  } catch (error) {
    console.error('Failed to fetch products from Sheets:', error);
    throw new Error('Không thể tải dữ liệu sản phẩm từ Google Sheets');
  }
}

/**
 * Fetch a single product by ID from Google Sheets
 * Optimized for QR code use case: in sẵn QR với ID cố định, sau đó thay đổi dữ liệu trên Sheet
 */
export async function getProductById(id: string): Promise<Product | null> {
  try {
    const products = await getProducts();
    const product = products.find((p) => p.id === id || p.id === String(id));
    return product || null;
  } catch (error) {
    console.error(`Failed to fetch product ${id}:`, error);
    return null;
  }
}
export interface Media {
  images: string[];
  videos: string[];
  description?: string;
}

export interface ProductMedia {
  mediaMain: Media;
  mediaCachSuDung?: Media;
  mediaSanXuat?: Media;
}

export interface Vendor {
  vendor_id: string;
  team: string;
  contact_name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
}

export interface Product {
  id: string;
  vendor_id: string;
  slug: string;
  name: string;
  team: string;
  description: string;
  short_desc: string;
  detail_desc: string;
  price: number;
  currency: string;
  media: ProductMedia;
  category: string;
  tags: string[];
  status: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
  vendor?: Vendor;
}

// export const products: Product[] = [
//   {
//     id: "traicaydia",
//     name: "",
//     team: "",
//     description: "",
//     price: 120000,
//     currency: "VND",
//     media: {
//       mediaMain: {
//         images: [
//           "https://res.cloudinary.com/dlkrskgwq/image/upload/v1758860098/imgMain2_gegaje.jpg",
//           "https://res.cloudinary.com/dlkrskgwq/image/upload/v1758860062/imgMain1_nybpvf.jpg"
//         ],
//         videos: [

//         ]
//       },
//       mediaCachSuDung: {
//         images: [
//           "https://res.cloudinary.com/dlkrskgwq/image/upload/v1758860124/imgUse1_nqtycw.png"
//         ],
//         videos: [
//         ],
//         description: "Hòa vài giọt tinh dầu với nước ấm để xông hoặc massage nhẹ"
//       },
//       mediaSanXuat: {
//         images: [
//           "https://res.cloudinary.com/dlkrskgwq/image/upload/v1758860113/imgProd1_qqaba2.jpg"
//         ],
//         videos: [
//           "https://res.cloudinary.com/dlkrskgwq/video/upload/v1758860109/prodVideo1_m9ww7t.mp4",
//           "https://res.cloudinary.com/dlkrskgwq/video/upload/v1758860105/prodVideo2_n3suhy.mp4"
//         ],
//         description: ""
//       }
//     },
//     category: "Tráng miệng",
//     tags: ["", ""],
//     createdAt: "2025-09-25T08:00:00Z",
//     updatedAt: "2025-09-25T10:00:00Z"
//   },
//   {
//     id: "p2",
//     name: "Nước cao vắt tràm",
//     team: "Nhóm A",
//     description: "Sản phẩm tinh dầu tràm nguyên chất, tốt cho sức khỏe",
//     price: 120000,
//     currency: "VND",
//     media: {
//       mediaMain: {
//         images: [
//           "https://hinhmoc.com/wp-content/uploads/2019/05/con-coc.jpg",
//           "https://hinhmoc.com/wp-content/uploads/2019/05/con-coc.jpg"
//         ],
//         videos: [
//           "https://www.pexels.com/vi-vn/download/video/5002633/"
//         ]
//       },
//       mediaCachSuDung: {
//         images: [
//           "https://hinhmoc.com/wp-content/uploads/2019/05/con-coc.jpg",
//           "https://hinhmoc.com/wp-content/uploads/2019/05/con-coc.jpg"
//         ],
//         videos: [
//           "https://www.pexels.com/vi-vn/download/video/5002633/"
//         ],
//         description: "Hòa vài giọt tinh dầu với nước ấm để xông hoặc massage nhẹ"
//       },
//       mediaSanXuat: {
//         images: [
//           "https://hinhmoc.com/wp-content/uploads/2019/05/con-coc.jpg"
//         ],
//         videos: [
//           "https://www.pexels.com/vi-vn/download/video/5002633/"
//         ],
//         description: "Quy trình sản xuất thủ công, 100% nguyên liệu thiên nhiên"
//       }
//     },
//     category: "Nước cao vắt",
//     tags: ["thiên nhiên", "tốt cho bé"],
//     createdAt: "2025-09-25T08:00:00Z",
//     updatedAt: "2025-09-25T10:00:00Z"
//   },
//   {
//     id: "muzutachi",
//     name: "Trái cây đĩa tổng hợp",
//     team: "Mizutachi",
//     description: "Đĩa trái cây tổng hợp là sự kết hợp hài hòa giữa nhiều loại trái cây tươi ngon như nho, xoài, ổi, dứa, lê... được cắt lát tỉ mỉ, bày biện đẹp mắt trên đĩa. Mỗi phần trái cây đều được lựa chọn kỹ càng, đảm bảo độ tươi mới, ngọt thanh và giàu dinh dưỡng. Sản phẩm thích hợp dùng trong các buổi tiệc, liên hoan, họp mặt gia đình hoặc làm món tráng miệng sau bữa ăn. Đĩa trái cây không chỉ giúp thanh lọc cơ thể, bổ sung vitamin mà còn mang lại cảm giác mát lành, sảng khoái. Hương vị tự nhiên, không chất bảo quản, an toàn cho sức khỏe. Đặc biệt, sản phẩm được bọc màng thực phẩm đảm bảo vệ sinh, tiện lợi khi mang đi xa hoặc sử dụng ngay tại chỗ. Đây là lựa chọn lý tưởng cho những ai yêu thích sự tươi ngon, lành mạnh và muốn chăm sóc sức khỏe cho bản thân và gia đình.",
//     price: 120000,
//     currency: "VND",
//     media: {
//       mediaMain: {
//         images: [
//           "https://res.cloudinary.com/dlkrskgwq/image/upload/v1758860062/imgMain1_nybpvf.jpg" // Thay bằng link ảnh trái cây đĩa của bạn trên Cloudinary
//         ],
//         videos: []
//       },
//       mediaCachSuDung: {
//         images: [
//           "https://res.cloudinary.com/dlkrskgwq/image/upload/v1758860124/imgUse1_nqtycw.png"
//         ],
//         videos: [],
//         description: "Sử dụng trực tiếp sau khi mở màng bọc thực phẩm. Có thể dùng kèm muối chấm hoặc sữa chua để tăng hương vị. Bảo quản trong ngăn mát tủ lạnh nếu chưa dùng hết."
//       },
//       mediaSanXuat: {
//         images: [
//           "https://res.cloudinary.com/dlkrskgwq/image/upload/v1758860113/imgProd1_qqaba2.jpg"
//         ],
//         videos: [
//           "https://res.cloudinary.com/dlkrskgwq/video/upload/v1758860109/prodVideo1_m9ww7t.mp4"
//         ],
//         description: "Trái cây được chọn lọc kỹ càng, rửa sạch, gọt vỏ và cắt lát ngay trước khi đóng gói để đảm bảo độ tươi ngon và an toàn vệ sinh thực phẩm."
//       }
//     },
//     category: "Tráng miệng",
//     tags: ["trái cây", "tươi ngon", "sức khỏe"],
//     createdAt: "2025-09-25T08:00:00Z",
//     updatedAt: "2025-09-25T10:00:00Z"
//   }

// ];
