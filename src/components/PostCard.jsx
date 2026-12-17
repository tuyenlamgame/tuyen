import { Fragment } from "react";
import { getHighlightSegments } from "../utils/searchPosts";

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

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

function PostCard({ post, onLike, searchQuery = "" }) {
  console.log("Render PostCard:", post.id);
  const isLiked = Boolean(post.liked);

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author">
          <span className="avatar" aria-hidden="true">
            {getInitials(post.author)}
          </span>
          <strong>
            <HighlightedText text={post.author} query={searchQuery} />
          </strong>
        </div>
        <span className="post-time">{post.time}</span>
      </div>
      <p className="post-content">
        <HighlightedText text={post.content} query={searchQuery} />
      </p>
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
        <button
          type="button"
          className={isLiked ? "like-btn is-liked" : "like-btn"}
          disabled={isLiked}
          onClick={() => onLike(post.id)}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill={isLiked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 10v12" />
            <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
          </svg>
          {isLiked ? "Đã thích" : "Thích"}
        </button>
      </div>
    </article>
  );
}

export default PostCard;
