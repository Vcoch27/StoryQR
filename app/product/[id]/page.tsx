
'use client';

import { products } from '../../../lib/products';
import { notFound } from 'next/navigation';

import OverlapTopSlider from '@/components/sliders/OverlapTopSlider';
import BasicSlider from '@/components/sliders/BasicSlider';
import Image from 'next/image';
import { useState, use } from 'react';

interface PageProps {
  params: {
    id: string;
  };
}


export default function ProductPage(props: PageProps) {
  // Type guard để kiểm tra Promise
  function isPromise<T>(val: unknown): val is Promise<T> {
    return !!val && typeof (val as any).then === 'function';
  }
  const params = isPromise(props.params) ? use(props.params) : props.params;
  const typedParams = params as { id: string };
  const product = products.find((p) => p.id === typedParams.id);
  const [currentVideoIdx, setCurrentVideoIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(true);

  if (!product) {
    notFound();
  }

  // Xử lý chuyển video tiếp theo khi hết video
  const handleVideoEnded = () => {
    if (
      product.media.mediaCachSuDung &&
      product.media.mediaCachSuDung.videos &&
      currentVideoIdx < product.media.mediaCachSuDung.videos.length - 1
    ) {
      setCurrentVideoIdx(currentVideoIdx + 1);
    } else {
      setShowVideo(false);
    }
  };

  return (
  <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#e0e7ff] to-[#f0fdfa] font-quicksand">
      {/* Header Logo */}
      <header className="w-full flex items-center justify-between py-4 px-8 bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-900 shadow-lg mb-8">
        <div className="flex items-center gap-6">
          <Image src="https://res.cloudinary.com/dlkrskgwq/image/upload/v1758866751/storyqrlogo_hx85zz.png" alt="Story QR Logo" width={90} height={90} className="rounded-full" />
          <span className="text-5xl md:text-7xl font-quicksand text-white drop-shadow-lg">Story QR</span>
        </div>
      </header>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8 bg-gradient-to-r from-blue-50 via-white to-indigo-50 rounded-2xl shadow p-6 border border-blue-100">
          <h1 className="text-4xl md:text-6xl font-quicksand text-indigo-900 mb-2 drop-shadow-lg">
            {product.name}
          </h1>
          <div className="text-base md:text-lg text-gray-700 flex flex-wrap gap-4 font-quicksand">
            <span>Nhà cung cấp: <b className='text-indigo-700'>{product.team}</b></span>
            <span>Danh mục: <b className='text-indigo-700'>{product.category}</b></span>
            <span className="text-indigo-600 font-bold bg-indigo-50 px-3 py-1 rounded-full shadow-sm">{product.price.toLocaleString()} {product.currency}</span>
          </div>
        </div>
        <div className="mb-12 rounded-2xl overflow-hidden shadow-xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50 to-blue-50">
          <OverlapTopSlider
            media={product.media.mediaMain}
            title={product.name}
            price={`${product.price.toLocaleString()} ${product.currency}`}
            features={product.tags}
          />
        </div>

        {/* Production process section */}
        {product.media.mediaSanXuat && (
          <div className="mt-12 bg-gradient-to-r from-indigo-50 via-white to-blue-50 rounded-2xl shadow p-8 border border-indigo-100">
            <h2 className="text-2xl font-bold mb-4 text-indigo-900 drop-shadow">Mô tả sản xuất</h2>
            <BasicSlider media={product.media.mediaSanXuat} />
            {product.media.mediaSanXuat.description && (
              <p className="mt-4 text-gray-700 text-center">{product.media.mediaSanXuat.description}</p>
            )}
          </div>
        )}

        {/* Usage instructions section */}
        {product.media.mediaCachSuDung && (
          <div className="mt-12 bg-gradient-to-r from-blue-50 via-white to-indigo-50 rounded-2xl shadow p-8 border border-blue-100">
            <h2 className="text-2xl font-bold mb-4 text-indigo-900 drop-shadow">Cách sử dụng</h2>
            {/* Nếu có video thì ưu tiên hiển thị video, không dùng slider */}
            {product.media.mediaCachSuDung.videos && product.media.mediaCachSuDung.videos.length > 0 && showVideo ? (
              <div className="flex flex-col md:flex-row items-center bg-white rounded-2xl shadow-lg p-6 gap-8 border border-indigo-100">
                <div className="w-full md:w-1/2 flex items-center justify-center">
                  <video
                    muted
                    autoPlay
                    controls={false}
                    playsInline
                    className="w-full h-64 md:h-80 rounded-xl object-contain bg-black"
                    poster={product.media.mediaCachSuDung.images?.[currentVideoIdx]}
                    onEnded={handleVideoEnded}
                  >
                    <source src={product.media.mediaCachSuDung.videos[currentVideoIdx]} type="video/mp4" />
                  </video>
                </div>
                <div className="w-full md:w-1/2 flex flex-col gap-4">
                  <div className="text-xl font-semibold text-indigo-700 mb-2">Hướng dẫn sử dụng</div>
                  {product.media.mediaCachSuDung.description && (
                    <p className="text-gray-700 mb-2">{product.media.mediaCachSuDung.description}</p>
                  )}
                </div>
              </div>
            ) : (
              <>
                <BasicSlider media={product.media.mediaCachSuDung} />
                {product.media.mediaCachSuDung.description && (
                  <p className="mt-4 text-gray-700 text-center">{product.media.mediaCachSuDung.description}</p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}