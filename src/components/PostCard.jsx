import { Fragment, useState } from "react";
import { getInitials } from "../utils/postHelpers";
import { getHighlightSegments } from "../utils/searchPosts";

function HighlightedText({ text, query }) {
  const segments = getHighlightSegments(text, query);
  return segments.map((segment, index) =>
    segment.match ? (
      <mark key={index} className="search-highlight">
        {segment.text}
      </mark>
    ) : (
      <Fragment key={index}>{segment.text}</Fragment>
    )
  );
}

function PostCard({
  post,
  onLike,
  onSave,
  onDelete,
  canDelete = false,
  searchQuery = "",
  isFocused = false,
}) {
  const [expanded, setExpanded] = useState(false);
  const isLiked = Boolean(post.liked);
  const isSaved = Boolean(post.saved);
  const isLongPost = post.content.length > 120;
  const displayedContent =
    expanded || !isLongPost
      ? post.content
      : `${post.content.slice(0, 120)}...`;

  return (
    <article
      id={`post-${post.id}`}
      className={isFocused ? "post-card is-focused" : "post-card"}
    >
      <div className="post-meta">
        <div className="post-author">
          <span className="avatar" aria-hidden="true">
            {getInitials(post.author)}
          </span>
          <div className="post-author-stack">
            <strong>
              <HighlightedText text={post.author} query={searchQuery} />
            </strong>
            <span className="post-time">{post.time}</span>
          </div>
        </div>

        {post.topic && (
          <span className="post-topic" data-topic={post.topic}>
            <HighlightedText text={post.topic} query={searchQuery} />
          </span>
        )}
      </div>

      <p className="post-content">
        <HighlightedText text={displayedContent} query={searchQuery} />
      </p>

      {post.location &&
        Number.isFinite(Number(post.location.lat)) &&
        Number.isFinite(Number(post.location.lng)) && (
          <div className="post-location-tag">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>
              Có vị trí đính kèm:{" "}
              <strong>
                {Number(post.location.lat).toFixed(5)},{" "}
                {Number(post.location.lng).toFixed(5)}
              </strong>
            </span>
            <a
              href={`https://www.google.com/maps?q=${encodeURIComponent(
                `${post.location.lat},${post.location.lng}`
              )}`}
              target="_blank"
              rel="noreferrer"
            >
              Xem bản đồ ↗
            </a>
          </div>
        )}

      {isLongPost && (
        <button
          type="button"
          className="read-more-btn"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      <div className="post-actions">
        <span className={isLiked ? "post-likes is-liked" : "post-likes"}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={isLiked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
          {post.likes} lượt thích
        </span>

        <div className="post-action-buttons">
          {canDelete && onDelete && (
            <button
              type="button"
              className="delete-post-btn"
              onClick={() => onDelete(post.id)}
              title="Xóa bài viết"
              aria-label="Xóa bài viết"
            >
              Xóa
            </button>
          )}

          {onSave && (
            <button
              type="button"
              className={isSaved ? "save-btn is-saved" : "save-btn"}
              aria-pressed={isSaved}
              title={isSaved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
              onClick={() => onSave(post.id)}
            >
              {isSaved ? "Đã lưu" : "Lưu"}
            </button>
          )}

          <button
            type="button"
            className={isLiked ? "like-btn is-liked" : "like-btn"}
            aria-pressed={isLiked}
            title={isLiked ? "Nhấn để bỏ thích" : "Thích bài viết"}
            onClick={() => onLike(post.id)}
          >
            {isLiked ? "Đã thích" : "Thích"} ({post.likes})
          </button>
        </div>
      </div>
    </article>
  );
}

export default PostCard;
