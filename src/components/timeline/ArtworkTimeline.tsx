"use client";

import { Artwork } from "@prisma/client";
import Image from "next/image";
import { formatDate, parseTags, getAverageScore } from "@/lib/utils";
import { MessageSquare, Eye, Star } from "lucide-react";

interface ArtworkTimelineProps {
  artworks: Artwork[];
  onSelect?: (artwork: Artwork) => void;
}

export default function ArtworkTimeline({
  artworks,
  onSelect,
}: ArtworkTimelineProps) {
  const sortedArtworks = [...artworks].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="relative">
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
      
      <div className="space-y-6">
        {sortedArtworks.map((artwork, index) => {
          const avgScore = getAverageScore({
            creativity: artwork.creativity,
            technique: artwork.technique,
            expression: artwork.expression,
            colorSense: artwork.colorSense,
            composition: artwork.composition,
            attention: artwork.attention,
          });
          
          const tags = parseTags(artwork.tags);
          const hasComment = !!artwork.teacherComment;

          return (
            <div
              key={artwork.id}
              className="relative pl-16 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="absolute left-4 w-5 h-5 rounded-full border-4 border-white shadow-md z-10" style={{
                backgroundColor: avgScore >= 85 ? '#22c55e' : avgScore >= 70 ? '#0ea5e9' : '#f59e0b'
              }}></div>

              <div
                className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => onSelect?.(artwork)}
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="relative w-full sm:w-40 h-32 sm:h-auto flex-shrink-0 bg-gray-100">
                    <Image
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      fill
                      className="object-cover"
                    />
                    {avgScore > 0 && (
                      <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 flex items-center gap-1">
                        <Star className="w-3 h-3 text-warning-500 fill-warning-500" />
                        <span className="text-xs font-semibold text-gray-700">{avgScore}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="text-base font-semibold text-gray-900">
                          {artwork.title}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {formatDate(artwork.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {hasComment && (
                          <div className="flex items-center gap-1 text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                            <MessageSquare className="w-3 h-3" />
                            已点评
                          </div>
                        )}
                        {artwork.isVisibleToParent && (
                          <div className="flex items-center gap-1 text-xs text-success-600 bg-success-50 px-2 py-1 rounded-full">
                            <Eye className="w-3 h-3" />
                            已公开
                          </div>
                        )}
                      </div>
                    </div>

                    {artwork.courseTheme && (
                      <p className="text-sm text-gray-600 mb-2">
                        课程主题：{artwork.courseTheme}
                      </p>
                    )}

                    {artwork.description && (
                      <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                        {artwork.description}
                      </p>
                    )}

                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {tags.slice(0, 4).map((tag, tagIndex) => (
                          <span key={tagIndex} className="tag tag-accent">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
