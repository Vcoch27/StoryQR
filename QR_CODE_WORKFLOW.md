# QR Code Workflow - Hướng dẫn sử dụng

## 🎯 Quy trình sử dụng QR Code

### Bước 1: Tạo dữ liệu sản phẩm trên Google Sheets

1. Mở Google Sheets: https://docs.google.com/spreadsheets/d/1kJUL05j0WkOjJcseVP5K0dAl36G9JhDOMtP4N4jwgUI/edit
2. Vào sheet **WebsiteData**
3. Thêm sản phẩm mới với các cột:

| id        | vendor_id | slug        | name        | team   | category   | price  | currency | tags          | short_desc | detail_desc    | media_json | status |
| --------- | --------- | ----------- | ----------- | ------ | ---------- | ------ | -------- | ------------- | ---------- | -------------- | ---------- | ------ |
| **sp001** | 1         | san-pham-01 | Sản phẩm 01 | Team A | Danh mục A | 150000 | VND      | organic,fresh | Mô tả ngắn | Mô tả chi tiết | {...}      | active |
| **sp002** | 1         | san-pham-02 | Sản phẩm 02 | Team A | Danh mục B | 200000 | VND      | premium       | Mô tả ngắn | Mô tả chi tiết | {...}      | active |

**Lưu ý quan trọng:**

- Cột `id` là duy nhất cho mỗi sản phẩm - đây là ID dùng trong URL QR code
- Cột `status` phải là **"active"** để sản phẩm hiển thị
- `media_json` chứa JSON của media (xem mẫu bên dưới)

### Bước 2: Tạo QR Code cho sản phẩm

Tạo QR code trỏ đến URL với format:

```
https://yourdomain.com/product/{id}
```

Ví dụ:

- Sản phẩm có `id = sp001` → QR code: `https://yourdomain.com/product/sp001`
- Sản phẩm có `id = sp002` → QR code: `https://yourdomain.com/product/sp002`
- Sản phẩm có `id = ca-phe-arabica` → QR code: `https://yourdomain.com/product/ca-phe-arabica`

**Công cụ tạo QR code:**

- https://www.qr-code-generator.com/
- https://www.qrcode-monkey.com/
- https://goqr.me/

### Bước 3: In QR Code

1. Tạo QR code cho các ID sản phẩm
2. **In QR code với ID cố định** (không cần in lại sau này)
3. Dán QR code lên sản phẩm/bao bì/tem nhãn

### Bước 4: Cập nhật dữ liệu linh hoạt

**Đây là ưu điểm chính:** Sau khi in QR code, bạn chỉ cần:

1. Mở Google Sheets
2. Thay đổi dữ liệu trong hàng có `id` tương ứng:
   - Đổi tên sản phẩm
   - Cập nhật giá
   - Thay ảnh/video (sửa URL trong `media_json`)
   - Sửa mô tả
   - Thêm/bớt tags
3. **Lưu** → Website tự động cập nhật sau tối đa **5 phút** (do cache)

**Không cần:**

- ❌ In lại QR code
- ❌ Thay đổi code website
- ❌ Deploy lại website

## 📸 Cấu trúc media_json

Trong cột `media_json`, nhập JSON như sau (có thể nhiều dòng):

```json
{
  "mediaMain": {
    "images": ["https://res.cloudinary.com/demo/image/upload/w_800/sample.jpg"],
    "videos": ["https://res.cloudinary.com/demo/video/upload/w_800/sea_turtle.mp4"],
    "description": "Ảnh chính + Video giới thiệu"
  },
  "mediaSanXuat": {
    "images": ["https://res.cloudinary.com/demo/image/upload/w_800/coffee_beans.jpg"],
    "videos": ["https://res.cloudinary.com/demo/video/upload/w_800/dog.mp4"],
    "description": "Quy trình sản xuất (ảnh + video demo)"
  },
  "mediaCachSuDung": {
    "images": ["https://res.cloudinary.com/demo/image/upload/w_800/coffee_cup.jpg"],
    "videos": ["https://res.cloudinary.com/demo/video/upload/w_800/bird.mp4"],
    "description": "Hướng dẫn sử dụng (ảnh + video demo)"
  }
}
```

## 🔄 Cache và Revalidation

- **Cache TTL:** 5 phút
- **Cách hoạt động:**
  - Lần đầu quét QR → Load từ Sheets → Cache 5 phút
  - Các lần quét sau (trong 5 phút) → Load từ cache (nhanh)
  - Sau 5 phút → Load lại từ Sheets → Cập nhật dữ liệu mới

**Để xem dữ liệu mới ngay lập tức trong development:**

```bash
# Restart dev server
npm run dev
```

**Trong production:**

- Đợi tối đa 5 phút để cache hết hạn
- Hoặc deploy lại để clear cache ngay

## 📋 Ví dụ Use Case

### Use Case 1: Bao bì sản phẩm

1. In QR code `sp001` lên 1000 bao bì
2. Hôm nay: Giá 150.000đ, ảnh cũ
3. Tuần sau: Cập nhật Sheets → Giá 120.000đ (giảm giá), ảnh mới
4. ✅ Tất cả 1000 QR code vẫn hoạt động và hiển thị thông tin mới!

### Use Case 2: Triển lãm/Sự kiện

1. In 50 QR code cho 50 sản phẩm
2. Trước sự kiện: Cập nhật thông tin chi tiết trên Sheets
3. Trong sự kiện: Khách quét QR → Xem sản phẩm realtime
4. Sau sự kiện: Cập nhật giá khuyến mại trên Sheets
5. ✅ QR code tái sử dụng cho sự kiện sau!

### Use Case 3: Menu nhà hàng

1. In QR code trên bàn với ID menu
2. Mỗi ngày đổi món → Chỉ cần cập nhật Sheets
3. ✅ Không cần in lại menu!

## 🚨 Lưu ý quan trọng

### ID cố định

- Chọn ID có ý nghĩa, dễ nhớ: `sp001`, `ca-phe`, `banh-mi-saigon`
- Không đổi ID sau khi in QR code
- ID phải unique (duy nhất)

### Status management

- Để ẩn sản phẩm tạm thời: Đổi `status` từ `active` → `draft`
- Người dùng quét QR sẽ thấy trang 404
- Để hiện lại: Đổi `status` về `active`

### Media URLs

- Dùng CDN như Cloudinary, ImgBB, hoặc Google Drive public links
- URL phải trực tiếp trỏ đến file ảnh/video (không phải landing page)
- Format hỗ trợ:
  - Images: `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`
  - Videos: `.mp4`, `.webm`, `.ogg`

## 🔧 Testing

Test QR code workflow:

```bash
# 1. Test fetch product by ID
npx tsx scripts/test-products.ts

# 2. Start dev server
npm run dev

# 3. Truy cập trực tiếp URL
http://localhost:3000/product/1
http://localhost:3000/product/sp001
http://localhost:3000/product/ca-phe-arabica

# 4. Thay đổi dữ liệu trên Sheets

# 5. Đợi 5 phút hoặc restart dev server

# 6. Refresh trang → Thấy dữ liệu mới
```

## 📊 Monitoring

Để theo dõi sản phẩm nào đang active:

```bash
# Fetch tất cả products
npx tsx scripts/test-products.ts
```

Hoặc tạo danh sách ID trong Sheets để quản lý:

| QR Code ID | Tên sản phẩm   | Status | Vị trí in   | Ghi chú     |
| ---------- | -------------- | ------ | ----------- | ----------- |
| sp001      | Cà phê Arabica | active | Bao bì 500g | In 1000 tem |
| sp002      | Trà xanh       | active | Menu quán   | In 20 QR    |
| sp003      | Bánh mì        | draft  | Chưa dùng   | Dự phòng    |

## 🎉 Lợi ích

✅ **Tiết kiệm chi phí:** In QR code 1 lần, dùng mãi mãi
✅ **Linh hoạt:** Thay đổi thông tin bất cứ lúc nào
✅ **Đơn giản:** Không cần kỹ thuật, chỉ cần biết Sheets
✅ **Realtime:** Cập nhật trong 5 phút
✅ **Không giới hạn:** Thêm bao nhiêu sản phẩm cũng được
✅ **SEO-friendly:** Mỗi sản phẩm có URL riêng

---

**Có thắc mắc?** Tham khảo `SHEETS_INTEGRATION.md` để biết thêm chi tiết kỹ thuật.
