'use client';

import { useState } from 'react';
import { Star, Send, Loader2, ThumbsUp, MessageSquareHeart } from 'lucide-react';

interface ReviewFormProps {
  onSubmit: (rating: number, comment: string) => void;
  isSubmitting?: boolean;
  existingRating?: number;
  existingComment?: string;
  isEditable?: boolean;
}

export function ReviewForm({
  onSubmit,
  isSubmitting = false,
  existingRating,
  existingComment,
  isEditable = true,
}: ReviewFormProps) {
  const [rating, setRating] = useState(existingRating || 0);
  const [comment, setComment] = useState(existingComment || '');
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    onSubmit(rating, comment);
  };

  if (!isEditable && existingRating) {
    return (
      <div className="memorial-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquareHeart className="w-5 h-5 text-memorial-500" />
          <h3 className="text-lg font-semibold text-memorial-900">我的评价</h3>
        </div>

        <div className="flex items-center gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`w-6 h-6 ${
                star <= existingRating
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-memorial-200'
              }`}
            />
          ))}
          <span className="text-sm text-memorial-600 ml-2">{existingRating}分</span>
        </div>

        {existingComment && (
          <div className="p-4 bg-memorial-50 rounded-xl">
            <p className="text-memorial-700 leading-relaxed">"{existingComment}"</p>
          </div>
        )}

        <div className="mt-4 flex items-center gap-2 text-sm text-memorial-500">
          <ThumbsUp className="w-4 h-4" />
          <span>感谢您的评价！您的反馈对我们很重要。</span>
        </div>
      </div>
    );
  }

  return (
    <div className="memorial-card p-6">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquareHeart className="w-5 h-5 text-memorial-500" />
        <h3 className="text-lg font-semibold text-memorial-900">评价服务</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-memorial-700 mb-3">
            评分
          </label>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 transition-transform hover:scale-110"
                disabled={isSubmitting}
              >
                <Star
                  className={`w-8 h-8 transition-colors
                    ${star <= (hoverRating || rating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-memorial-200'
                    }
                    ${isSubmitting ? 'cursor-not-allowed' : 'cursor-pointer'}
                  `}
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="text-sm text-memorial-600 ml-3 font-medium">
                {rating === 1 && '很差'}
                {rating === 2 && '一般'}
                {rating === 3 && '还不错'}
                {rating === 4 && '很好'}
                {rating === 5 && '非常满意'}
              </span>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-memorial-700 mb-2">
            评价内容 <span className="text-memorial-400">(可选)</span>
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="请分享您对这次服务的感受和建议..."
            className="w-full p-4 border border-memorial-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-memorial-400 focus:border-transparent transition-all"
            rows={4}
            maxLength={500}
            disabled={isSubmitting}
          />
          <p className="text-xs text-memorial-400 mt-2 text-right">
            {comment.length}/500
          </p>
        </div>

        <button
          type="submit"
          disabled={rating === 0 || isSubmitting}
          className="w-full memorial-button py-3.5 font-medium flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              提交中...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              提交评价
            </>
          )}
        </button>

        <p className="text-xs text-center text-memorial-400">
          您的评价将帮助我们不断改进服务质量
        </p>
      </form>
    </div>
  );
}
