// Lấy dữ liệu Product từ Google Drive direct link
const GOOGLE_DRIVE_JSON =
  "https://drive.google.com/uc?export=download&id=1asiUBw6O-u7Orc3Ri0wPgtJCePYylJtY";

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(GOOGLE_DRIVE_JSON, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Không lấy được dữ liệu products.json từ Google Drive");
  }
  return res.json();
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

export interface Product {
  id: string;
  name: string;
  team: string;
  description: string;
  price: number;
  currency: string;
  media: ProductMedia;
  category: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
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