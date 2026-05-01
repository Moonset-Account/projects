import type { CommentWithAccount } from "~/types";
import {
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  RISK_LEVEL_LABELS,
  RISK_LEVEL_VARIANTS,
  COMMENT_STATUS_LABELS,
  COMMENT_STATUS_COLORS,
  formatRelativeTime,
  formatNumber,
  highlightHitWords,
} from "~/utils";
import { useFetcher } from "@remix-run/react";
import { useState } from "react";

interface CommentCardProps {
  comment: CommentWithAccount;
  viewMode?: "list" | "masonry";
  onUpdate?: () => void;
}

export function CommentCard({
  comment,
  viewMode = "list",
  onUpdate,
}: CommentCardProps) {
  const fetcher = useFetcher();
  const [showActions, setShowActions] = useState(false);

  const isHighRisk = ["CRITICAL", "HIGH"].includes(comment.riskLevel);
  const riskVariant = RISK_LEVEL_VARIANTS[comment.riskLevel];

  const handleStatusChange = (status: string) => {
    fetcher.submit(
      { commentId: comment.id, status },
      { method: "post", action: "/api/comments/update" }
    );
    setShowActions(false);
    onUpdate?.();
  };

  const handleHide = () => {
    fetcher.submit(
      { commentId: comment.id, action: "hide" },
      { method: "post", action: "/api/comments/update" }
    );
    setShowActions(false);
    onUpdate?.();
  };

  const handleAddToBlacklist = () => {
    fetcher.submit(
      { type: "user", value: comment.authorName, reason: "评论内容违规" },
      { method: "post", action: "/api/blacklist/add" }
    );
    setShowActions(false);
  };

  if (viewMode === "masonry") {
    return (
      <div className="masonry-item">
        <div
          className={`bg-white rounded-xl shadow-sm border transition-all duration-200 hover:shadow-md ${isHighRisk ? "border-red-200 ring-1 ring-red-100" : "border-gray-100"}`}
        >
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div
                  className={`w-8 h-8 rounded-full ${PLATFORM_COLORS[comment.platform]} flex items-center justify-center text-white text-xs font-medium`}
                >
                  {PLATFORM_LABELS[comment.platform].charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {comment.authorName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {PLATFORM_LABELS[comment.platform]}
                  </p>
                </div>
              </div>
              <span className={`risk-badge risk-badge-${riskVariant}`}>
                {RISK_LEVEL_LABELS[comment.riskLevel]}
              </span>
            </div>

            <p className="text-sm text-gray-700 mb-3 leading-relaxed">
              {highlightHitWords(comment.content, comment.hitWords)}
            </p>

            {comment.hitWords.length > 0 && (
              <div className="mb-3">
                <div className="flex flex-wrap gap-1">
                  {comment.hitWords.map((word, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-700 border border-red-200"
                    >
                      <svg
                        className="w-3 h-3 mr-1"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 text-xs text-gray-500">
                <span className="flex items-center">
                  <svg
                    className="w-3 h-3 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                  {formatNumber(comment.likeCount)}
                </span>
                <span className="flex items-center">
                  <svg
                    className="w-3 h-3 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  {formatNumber(comment.replyCount)}
                </span>
                <span>{formatRelativeTime(comment.createdAt)}</span>
              </div>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${COMMENT_STATUS_COLORS[comment.status]}`}
              >
                {COMMENT_STATUS_LABELS[comment.status]}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border transition-all duration-200 hover:shadow-md ${isHighRisk ? "border-red-200 ring-1 ring-red-100" : "border-gray-100"}`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4 flex-1">
            <div className="flex-shrink-0">
              {comment.authorAvatar ? (
                <img
                  src={comment.authorAvatar}
                  alt={comment.authorName}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {comment.authorName.charAt(0)}
                  </span>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-sm font-medium text-gray-900">
                  {comment.authorName}
                </span>
                <div
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white ${PLATFORM_COLORS[comment.platform]}`}
                >
                  {PLATFORM_LABELS[comment.platform]}
                </div>
                <span className={`risk-badge risk-badge-${riskVariant}`}>
                  {RISK_LEVEL_LABELS[comment.riskLevel]}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-2">
                来自账号: {comment.account.username} ·{" "}
                {formatRelativeTime(comment.createdAt)}
              </p>

              <p className="text-gray-700 leading-relaxed mb-3">
                {highlightHitWords(comment.content, comment.hitWords)}
              </p>

              {comment.hitWords.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1.5">命中关键词:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {comment.hitWords.map((word, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-700 border border-red-200"
                      >
                        <svg
                          className="w-3 h-3 mr-1"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className="flex items-center">
                  <svg
                    className="w-4 h-4 mr-1 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                  {formatNumber(comment.likeCount)} 点赞
                </span>
                <span className="flex items-center">
                  <svg
                    className="w-4 h-4 mr-1 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  {formatNumber(comment.replyCount)} 回复
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end space-y-2 ml-4">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium ${COMMENT_STATUS_COLORS[comment.status]}`}
            >
              {COMMENT_STATUS_LABELS[comment.status]}
            </span>

            <div className="relative">
              <button
                onClick={() => setShowActions(!showActions)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
                  />
                </svg>
              </button>

              {showActions && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowActions(false)}
                  />
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20 py-1">
                    <button
                      onClick={() => handleStatusChange("REVIEWED")}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                    >
                      <svg
                        className="w-4 h-4 mr-2 text-blue-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      标记已审核
                    </button>
                    <button
                      onClick={() => handleStatusChange("RESOLVED")}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                    >
                      <svg
                        className="w-4 h-4 mr-2 text-green-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      标记已处理
                    </button>
                    <hr className="my-1" />
                    <button
                      onClick={handleHide}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                    >
                      <svg
                        className="w-4 h-4 mr-2 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                      隐藏评论
                    </button>
                    <button
                      onClick={handleAddToBlacklist}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                    >
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                        />
                      </svg>
                      加入黑名单
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
