import { getProductById } from '../../../lib/products';
import { notFound } from 'next/navigation';
import OverlapTopSlider from '@/components/sliders/OverlapTopSlider';
import BasicSlider from '@/components/sliders/BasicSlider';
import GoogleDriveVideo from '@/components/GoogleDriveVideo';
import Image from 'next/image';

// Disable cache - always fetch fresh data from Sheets
// Khi F5 sẽ load dữ liệu mới nhất từ Google Sheets
export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: PageProps) {
  // Await params for Next.js 15 compatibility
  const { id } = await params;

  // Fetch product by ID from Google Sheets
  const product = await getProductById(id);

  // If product not found or not active, show 404
  if (!product) {
    notFound();
  }

  // Logic video chuyển slide giữ nguyên, nhưng cần dùng useState/use client nếu muốn điều khiển video client-side
  // Nếu muốn giữ video chuyển slide client-side, cần tách phần video thành component con 'use client'
  // Ở đây sẽ render UI như cũ, nhưng video sẽ không tự chuyển slide nếu không dùng client component

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#e0e7ff] to-[#f0fdfa] font-quicksand">
      {/* Header Logo */}
      <header className="w-full flex items-center justify-center md:justify-between py-3 md:py-4 px-4 md:px-8 bg-gradient-to-r from-blue-100 via-blue-50 to-white border-b border-gray-200 shadow-sm mb-4 md:mb-8">
        <div className="flex items-center gap-3 md:gap-6">
          <Image
            src="https://res.cloudinary.com/dlkrskgwq/image/upload/v1758866751/storyqrlogo_hx85zz.png"
            alt="Story QR Logo"
            width={60}
            height={60}
            className="rounded-full md:w-[90px] md:h-[90px]"
          />
          <div className="flex flex-col">
            <span
              className="text-3xl md:text-5xl lg:text-7xl font-quicksand font-bold text-black"
              style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}
            >
              Story QR
            </span>
            <span className="text-xs md:text-base lg:text-xl font-quicksand text-gray-700 font-medium mt-0.5 md:mt-1 ml-0.5 md:ml-2">
              Cầu nối từ sản xuất đến người dùng
            </span>
          </div>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-3 md:px-6 py-4 md:py-8">
        {/* Product Header với status badge và vendor info */}
        <div className="mb-6 md:mb-8 bg-gradient-to-r from-blue-50 via-white to-indigo-50 rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 border border-blue-100">
          <div className="flex justify-between items-start mb-3 md:mb-4">
            <div className="flex items-center gap-3 md:gap-4 flex-1 pr-2">
              {product.logo && (
                <Image
                  src={product.logo}
                  alt={`${product.name} logo`}
                  width={60}
                  height={60}
                  className="object-contain md:w-[80px] md:h-[80px]"
                />
              )}
              <h1 className="text-2xl md:text-4xl lg:text-6xl font-quicksand text-indigo-900 drop-shadow-lg">
                {product.name}
              </h1>
            </div>
            <span
              className={`px-3 py-1 md:px-4 md:py-2 rounded-full text-xs md:text-sm font-semibold whitespace-nowrap ${
                product.status === 'active'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {product.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Product Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-600">ID:</span>
                <span className="text-indigo-700 font-mono">{product.id}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-600">Slug:</span>
                <span className="text-gray-700">{product.slug}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-600">Danh mục:</span>
                <span className="text-indigo-700 font-semibold">{product.category}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-600">Giá:</span>
                <span className="text-2xl text-indigo-600 font-bold">
                  {product.price.toLocaleString()} {product.currency}
                </span>
              </div>
              {product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {product.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Vendor Info */}
            {product.vendor && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg md:rounded-xl p-4 md:p-5 border border-amber-200 shadow-sm">
                <h3 className="text-base md:text-lg font-bold text-amber-900 mb-2 md:mb-3 flex items-center gap-2">
                  <svg
                    className="w-4 h-4 md:w-5 md:h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  Thông tin nhà cung cấp
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-semibold text-amber-800">Tên:</span>{' '}
                    <span className="text-gray-800">{product.vendor.team}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-amber-800">Người liên hệ:</span>{' '}
                    <span className="text-gray-800">{product.vendor.contact_name}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-amber-800">Điện thoại:</span>{' '}
                    <a
                      href={`tel:${product.vendor.phone}`}
                      className="text-blue-600 hover:underline"
                    >
                      {product.vendor.phone}
                    </a>
                  </div>
                  <div>
                    <span className="font-semibold text-amber-800">Email:</span>{' '}
                    <a
                      href={`mailto:${product.vendor.email}`}
                      className="text-blue-600 hover:underline break-all"
                    >
                      {product.vendor.email}
                    </a>
                  </div>
                  <div>
                    <span className="font-semibold text-amber-800">Địa chỉ:</span>{' '}
                    <span className="text-gray-800">{product.vendor.address}</span>
                  </div>
                  {product.vendor.note && (
                    <div className="mt-2 pt-2 border-t border-amber-200">
                      <span className="font-semibold text-amber-800">Ghi chú:</span>{' '}
                      <span className="text-gray-600 italic">{product.vendor.note}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          {product.detail_desc && (
            <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t border-indigo-100">
              <h3 className="text-base md:text-lg font-bold text-indigo-900 mb-2">
                Mô tả chi tiết
              </h3>
              <p className="text-sm md:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                {product.detail_desc}
              </p>
            </div>
          )}
        </div>
        <div className="mb-8 md:mb-12 rounded-xl md:rounded-2xl overflow-hidden shadow-xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50 to-blue-50">
          <OverlapTopSlider
            media={product.media.mediaMain}
            title={product.name}
            price={`${product.price.toLocaleString()} ${product.currency}`}
            features={product.tags}
          />
        </div>

        {/* Production process section */}
        {product.media.mediaSanXuat &&
          (product.media.mediaSanXuat.images.length > 0 ||
            product.media.mediaSanXuat.videos.length > 0) && (
            <div className="mt-8 md:mt-12 bg-gradient-to-r from-indigo-50 via-white to-blue-50 rounded-xl md:rounded-2xl shadow-lg p-4 md:p-8 border border-indigo-100">
              <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-4 md:mb-6 text-indigo-900 drop-shadow flex items-center gap-2 md:gap-3">
                <svg
                  className="w-6 h-6 md:w-8 md:h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                  />
                </svg>
                Quy trình sản xuất
              </h2>
              <BasicSlider media={product.media.mediaSanXuat} />
              {product.media.mediaSanXuat.description && (
                <p className="mt-4 md:mt-6 text-sm md:text-base lg:text-lg text-gray-700 text-center leading-relaxed bg-white/50 rounded-lg p-3 md:p-4 whitespace-pre-line">
                  {product.media.mediaSanXuat.description}
                </p>
              )}
            </div>
          )}

        {/* Usage instructions section */}
        {product.media.mediaCachSuDung &&
          (product.media.mediaCachSuDung.images.length > 0 ||
            product.media.mediaCachSuDung.videos.length > 0) && (
            <div className="mt-8 md:mt-12 bg-gradient-to-r from-blue-50 via-white to-indigo-50 rounded-xl md:rounded-2xl shadow-lg p-4 md:p-8 border border-blue-100">
              <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-4 md:mb-6 text-indigo-900 drop-shadow flex items-center gap-2 md:gap-3">
                <svg
                  className="w-6 h-6 md:w-8 md:h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Hướng dẫn sử dụng
              </h2>
              {product.media.mediaCachSuDung.videos &&
              product.media.mediaCachSuDung.videos.length > 0 ? (
                <div className="flex flex-col md:flex-row items-center bg-white rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 gap-4 md:gap-8 border border-indigo-100">
                  <div className="w-full md:w-1/2 flex items-center justify-center bg-black rounded-lg md:rounded-xl overflow-hidden shadow-md">
                    <GoogleDriveVideo
                      url={product.media.mediaCachSuDung.videos[0]}
                      className="w-full h-48 md:h-64 lg:h-80"
                      poster={product.media.mediaCachSuDung.images?.[0]}
                    />
                  </div>
                  <div className="w-full md:w-1/2 flex flex-col gap-4">
                    {product.media.mediaCachSuDung.description && (
                      <p className="text-sm md:text-base lg:text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                        {product.media.mediaCachSuDung.description}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <BasicSlider media={product.media.mediaCachSuDung} />
                  {product.media.mediaCachSuDung.description && (
                    <p className="mt-4 md:mt-6 text-sm md:text-base lg:text-lg text-gray-700 text-center leading-relaxed bg-white/50 rounded-lg p-3 md:p-4 whitespace-pre-line">
                      {product.media.mediaCachSuDung.description}
                    </p>
                  )}
                </>
              )}
            </div>
          )}
      </div>
    </div>
  );
}
