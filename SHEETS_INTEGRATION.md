# Google Sheets Integration

Hệ thống đã được chuyển sang đọc dữ liệu từ Google Sheets công khai thay vì file JSON.

## 📋 Cấu trúc Google Sheets

**Sheet URL:** https://docs.google.com/spreadsheets/d/1kJUL05j0WkOjJcseVP5K0dAl36G9JhDOMtP4N4jwgUI/edit?usp=sharing

### Sheet 1: WebsiteData

Chứa thông tin sản phẩm:

- **id**: ID sản phẩm (số hoặc chuỗi)
- **vendor_id**: ID nhà cung cấp (tham chiếu đến Vendors)
- **slug**: URL slug cho sản phẩm
- **name**: Tên sản phẩm
- **team**: Tên nhóm/nhà cung cấp
- **category**: Danh mục sản phẩm
- **price**: Giá (số)
- **currency**: Đơn vị tiền tệ (VND, USD, ...)
- **tags**: Tags phân tách bằng dấu phẩy (vd: "sạch,hữu cơ,đặc sản")
- **short_desc**: Mô tả ngắn
- **detail_desc**: Mô tả chi tiết
- **media_json**: Chuỗi JSON chứa thông tin media (xem cấu trúc bên dưới)
- **status**: Trạng thái (active/draft/archived) - chỉ hiển thị status='active'

### Sheet 2: Vendors

Chứa thông tin nhà cung cấp:

- **vendor_id**: ID nhà cung cấp
- **team**: Tên nhóm
- **contact_name**: Tên người liên hệ
- **phone**: Số điện thoại
- **email**: Email
- **address**: Địa chỉ
- **note**: Ghi chú nội bộ
- **password**: Mật khẩu (không được sử dụng ở client)

## 📸 Cấu trúc media_json

Cột `media_json` trong WebsiteData chứa JSON string với cấu trúc:

```json
{
  "mediaMain": {
    "images": ["https://example.com/image1.jpg"],
    "videos": ["https://example.com/video1.mp4"],
    "description": "Mô tả media chính"
  },
  "mediaSanXuat": {
    "images": ["https://example.com/prod1.jpg"],
    "videos": ["https://example.com/prod-video.mp4"],
    "description": "Quy trình sản xuất"
  },
  "mediaCachSuDung": {
    "images": ["https://example.com/usage1.jpg"],
    "videos": ["https://example.com/usage-video.mp4"],
    "description": "Hướng dẫn sử dụng"
  }
}
```

**Lưu ý:** Nhập JSON vào một ô duy nhất trong Google Sheets (có thể nhiều dòng).

## 🔧 Cách hoạt động

### 1. Fetch dữ liệu từ Sheets

- Sử dụng **Google Visualization API** (không cần authentication cho public sheets)
- URL format: `https://docs.google.com/spreadsheets/d/SHEET_ID/gviz/tq?tqx=out:json&sheet=SHEET_NAME`
- Hỗ trợ query để filter: `?tq=select * where M='active'` (cột M là status)

### 2. Cache

- Cache trong memory với TTL = 5 phút
- Next.js `fetch` cache với `revalidate: 300` (5 phút)
- ISR (Incremental Static Regeneration) cho product pages

### 3. Data Flow

```
Google Sheets
  → lib/sheets.ts (fetch & parse)
  → lib/products.ts (transform to Product objects)
  → app/product/[id]/page.tsx (render)
```

## 🧪 Testing

Chạy các test script để kiểm tra:

```bash
# Test Sheets fetching
npx tsx scripts/test-sheets.ts

# Test product parsing
npx tsx scripts/test-products.ts
```

## 🚀 Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📝 Cập nhật dữ liệu

1. Mở Google Sheets
2. Chỉnh sửa dữ liệu trong WebsiteData hoặc Vendors
3. Website sẽ tự động cập nhật sau tối đa 5 phút (do cache TTL)
4. Để cập nhật ngay lập tức trong dev, restart dev server

## ⚠️ Lưu ý

- **Sheet phải ở chế độ công khai** (Anyone with the link can view)
- Cột `status` trong WebsiteData phải là "active" để sản phẩm hiển thị
- `media_json` phải là JSON hợp lệ, nếu lỗi sẽ dùng giá trị mặc định (rỗng)
- `tags` phân tách bằng dấu phẩy, có thể có khoảng trắng
- `vendor_id` được dùng để join với Vendors sheet (optional)

## 📦 Files quan trọng

- `lib/sheets.ts` - Fetch và parse dữ liệu từ Google Sheets
- `lib/products.ts` - Transform sheet data thành Product objects
- `app/product/[id]/page.tsx` - Product detail page với ISR
- `scripts/test-*.ts` - Test scripts
