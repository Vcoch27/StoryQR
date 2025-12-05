'use client';

import { useState } from 'react';

interface GoogleDriveVideoProps {
  url: string;
  className?: string;
  poster?: string;
}

/**
 * Extract Google Drive file ID from URL
 */
function extractDriveFileId(url: string): string | null {
  if (!url.includes('drive.google.com')) return null;

  // Format: /file/d/{FILE_ID}/...
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];

  // Format: ?id={FILE_ID} or &id={FILE_ID}
  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1];

  return null;
}

/**
 * Component to display Google Drive videos using iframe embed
 */
export default function GoogleDriveVideo({ url, className = '', poster }: GoogleDriveVideoProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const fileId = extractDriveFileId(url);

  if (!fileId) {
    // Not a Google Drive video, try regular video tag
    return (
      <video muted autoPlay loop controls={false} playsInline className={className} poster={poster}>
        <source src={url} type="video/mp4" />
        Trình duyệt không hỗ trợ video.
      </video>
    );
  }

  // Google Drive video - use iframe embed
  const embedUrl = `https://drive.google.com/file/d/${fileId}/preview`;

  return (
    <div className={`relative ${className}`}>
      {!isLoaded && poster && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${poster})` }}
        />
      )}
      <iframe
        src={embedUrl}
        className="w-full h-full"
        allow="autoplay; encrypted-media"
        allowFullScreen
        onLoad={() => setIsLoaded(true)}
        style={{ border: 'none' }}
      />
    </div>
  );
}
