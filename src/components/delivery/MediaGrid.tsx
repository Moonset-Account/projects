'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Play, Maximize2, Eye, X } from 'lucide-react';
import type { MediaItem } from '@/lib/types';

interface MediaGridProps {
  mediaItems: MediaItem[];
  isLoading?: boolean;
}

export function MediaGrid({ mediaItems, isLoading = false }: MediaGridProps) {
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [visibleItems, setVisibleItems] = useState<number>(4);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleItems(prev => Math.min(prev + 2, mediaItems.length));
    }, 200);
    return () => clearInterval(timer);
  }, [mediaItems.length]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square bg-memorial-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (mediaItems.length === 0) {
    return (
      <div className="text-center py-12">
        <Eye className="w-12 h-12 text-memorial-300 mx-auto mb-4" />
        <p className="text-memorial-500">暂无媒体内容</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {mediaItems.slice(0, visibleItems).map((item, index) => (
          <div
            key={item.id}
            className={`
              relative group cursor-pointer overflow-hidden rounded-xl bg-memorial-100
              transform transition-all duration-500
              ${index < loadedImages.size ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
              ${index % 3 === 0 ? 'row-span-2' : ''}
            `}
            style={{
              animationDelay: `${index * 100}ms`,
            }}
            onClick={() => setSelectedItem(item)}
          >
            <Image
              src={item.thumbnailUrl || item.url}
              alt={item.caption || '媒体图片'}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              onLoad={() => {
                setLoadedImages(prev => new Set([...prev, item.id]));
              }}
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <p className="text-white text-sm font-medium truncate">
                {item.caption || '查看详情'}
              </p>
            </div>

            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-y-0 translate-y-2">
              <div className="w-10 h-10 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center">
                {item.type === 'video' ? (
                  <Play className="w-5 h-5 text-white" />
                ) : (
                  <Maximize2 className="w-5 h-5 text-white" />
                )}
              </div>
            </div>

            {item.type === 'video' && (
              <div className="absolute top-3 left-3">
                <div className="px-2 py-1 bg-black/40 backdrop-blur-sm rounded-full">
                  <Play className="w-4 h-4 text-white" />
                </div>
              </div>
            )}

            {!loadedImages.has(item.id) && (
              <div className="absolute inset-0 flex items-center justify-center bg-memorial-100">
                <div className="w-8 h-8 border-2 border-memorial-300 border-t-memorial-500 rounded-full animate-spin" />
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
          <button
            onClick={() => setSelectedItem(null)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          
          <div className="max-w-4xl max-h-full overflow-hidden">
            <div className="relative w-full" style={{ paddingBottom: '75%' }}>
              <Image
                src={selectedItem.url}
                alt={selectedItem.caption || '图片详情'}
                fill
                className="object-contain"
                sizes="100vw"
              />
            </div>
            {selectedItem.caption && (
              <p className="text-white text-center mt-4 text-lg font-medium">
                {selectedItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
