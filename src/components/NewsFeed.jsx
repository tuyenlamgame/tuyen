import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  totalCount,
  searchQuery = "",
  onLike,
  onClearSearch,
}) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  const total = totalCount ?? posts.length;
  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;

  return (
    <section className="feed">
      <div className="feed-header">
        <h2>
          {isSearching
            ? `Kết quả tìm kiếm (${posts.length}/${total} bài viết)`
            : `Bảng tin (${posts.length} bài viết)`}
        </h2>
      </div>
      {posts.length === 0 ? (
        <div className="feed-empty" role="status">
          <div className="feed-empty-icon" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
              <path d="M8 11h6" />
            </svg>
          </div>
          {isSearching ? (
            <>
              <h3>Không tìm thấy bài viết phù hợp</h3>
              <p>
                Không có bài viết nào khớp với “{trimmedQuery}”. Hãy thử từ khóa
                khác hoặc tìm theo tên tác giả.
              </p>
              {onClearSearch && (
                <button
                  type="button"
                  className="empty-reset-btn"
                  onClick={onClearSearch}
                >
                  Xóa bộ lọc tìm kiếm
                </button>
              )}
            </>
          ) : (
            <h3>Chưa có bài viết nào</h3>
          )}
        </div>
      ) : (
        <div className="feed-list">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLike={onLike}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default NewsFeed;
