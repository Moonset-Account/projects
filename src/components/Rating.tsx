import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export default function RatingStars({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = false,
}: RatingStarsProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: maxRating }, (_, i) => {
        const filled = i < Math.floor(rating);
        const halfFilled = !filled && i < rating;
        
        return (
          <Star
            key={i}
            className={cn(
              sizeClasses[size],
              filled
                ? 'text-warning-500 fill-warning-500'
                : halfFilled
                ? 'text-warning-300 fill-warning-300'
                : 'text-gray-300'
            )}
          />
        );
      })}
      {showValue && (
        <span className="ml-1 text-sm text-gray-600">{rating.toFixed(1)}</span>
      )}
    </div>
  );
}

interface RatingBarProps {
  score: number;
  maxScore?: number;
  label: string;
  showScore?: boolean;
}

export function RatingBar({
  score,
  maxScore = 10,
  label,
  showScore = true,
}: RatingBarProps) {
  const percentage = (score / maxScore) * 100;
  const getBarColor = () => {
    if (percentage >= 80) return 'bg-success-500';
    if (percentage >= 60) return 'bg-warning-500';
    return 'bg-danger-500';
  };

  return (
    <div className="mb-3">
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        {showScore && (
          <span className="text-sm text-gray-500">{score}/{maxScore}</span>
        )}
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={cn('h-2 rounded-full transition-all duration-500', getBarColor())}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

interface ScoreCardProps {
  title: string;
  scores: { category: string; score: number; maxScore?: number }[];
  overallScore?: number;
  overallMaxScore?: number;
}

export function ScoreCard({
  title,
  scores,
  overallScore,
  overallMaxScore = 100,
}: ScoreCardProps) {
  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {overallScore !== undefined && (
          <div className="text-right">
            <span className="text-2xl font-bold text-primary-600">
              {overallScore}
            </span>
            <span className="text-sm text-gray-500">/{overallMaxScore}</span>
          </div>
        )}
      </div>
      <div className="space-y-4">
        {scores.map((s, index) => (
          <RatingBar
            key={index}
            label={s.category}
            score={s.score}
            maxScore={s.maxScore || 10}
          />
        ))}
      </div>
    </div>
  );
}
