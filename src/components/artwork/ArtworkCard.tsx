"use client";

import { Artwork, Student } from "@prisma/client";
import Image from "next/image";
import { Eye, EyeOff, Edit, MessageSquare } from "lucide-react";
import { parseTags, formatDate, getAverageScore } from "@/lib/utils";

interface ArtworkCardProps {
  artwork: Artwork & {
    student?: Student | null;
  };
  onView?: (artwork: Artwork) => void;
  onEdit?: (artwork: Artwork) => void;
}

export default function ArtworkCard({
  artwork,
  onView,
  onEdit,
}: ArtworkCardProps) {
  const tags = parseTags(artwork.tags);
  const materials = parseTags(artwork.materials);
  
  const avgScore = getAverageScore({
    creativity: artwork.creativity,
    technique: artwork.technique,
    expression: artwork.expression,
    colorSense: artwork.colorSense,
    composition: artwork.composition,
    attention: artwork.attention,
  });

  const hasComment = !!artwork.teacherComment;

  return (
    <div
      className="bg-white rounded-xl shadow-sm overflow-hidden card-hover animate-fade-in"
      onClick={() => onView?.(artwork)}
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <Image
          src={artwork.imageUrl}
          alt={artwork.title}
          fill
          className="object-cover transition-transform duration-300 hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        
        <div className="absolute top-3 right-3 flex gap-2">
          <div
            className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
              artwork.isVisibleToParent
                ? "bg-success-500 text-white"
                : "bg-gray-500 text-white"
            }`}
          >
            {artwork.isVisibleToParent ? (
              <>
                <Eye className="w-3 h-3" />
                已公开
              </>
            ) : (
              <>
                <EyeOff className="w-3 h-3" />
                未公开
              </>
            )}
          </div>
        </div>

        {avgScore > 0 && (
          <div className="absolute bottom-3 left-3">
            <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center gap-1.5">
              <span className="text-xs text-gray-500">综合评分</span>
              <span className="text-sm font-bold text-primary-600">{avgScore}</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-gray-900 truncate">
              {artwork.title}
            </h3>
            {artwork.courseTheme && (
              <p className="text-xs text-gray-500 mt-0.5">
                主题：{artwork.courseTheme}
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-1 ml-2">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(artwork);
                }}
                className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {artwork.student && (
          <div className="flex items-center gap-2 mb-3">
            {artwork.student.avatarUrl && (
              <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-200">
                <Image
                  src={artwork.student.avatarUrl}
                  alt={artwork.student.name}
                  width={24}
                  height={24}
                  className="object-cover"
                />
              </div>
            )}
            <span className="text-sm text-gray-600">{artwork.student.name}</span>
          </div>
        )}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="tag tag-primary">
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="tag tag-gray">+{tags.length - 3}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3">
            {hasComment && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <MessageSquare className="w-3.5 h-3.5 text-primary-500" />
                已点评
              </div>
            )}
            {materials.length > 0 && (
              <span className="text-xs text-gray-400">
                材料：{materials.slice(0, 2).join("、")}
                {materials.length > 2 && "..."}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400">
            {formatDate(artwork.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
