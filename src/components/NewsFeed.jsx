import { useEffect } from "react";
import PostCard from "./PostCard";

function getFeedHeading({ activeTab, selectedMember, trimmedQuery, count, total }) {
  if (activeTab === "liked" && selectedMember) {
    return `Bài đã thích của ${selectedMember.author} (${count})`;
  }
  if (activeTab === "liked") {
    return `Bài viết đã thích (${count})`;
  }
  if (selectedMember) {
    return `Bài viết của ${selectedMember.author} (${count})`;
  }
  if (trimmedQuery) {
    return `Kết quả tìm kiếm (${count}/${total} bài viết)`;
  }
  return `Bảng tin (${count} bài viết)`;
}

function NewsFeed({
  posts,
  totalCount,
  activeTab = "all",
  selectedMember = null,
  searchQuery = "",
  onLike,
  onClearMember,
  onClearFilters,
}) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  const total = totalCount ?? posts.length;
  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;
  const isLikedOnly = activeTab === "liked";
  const hasAnyFilter = isLikedOnly || Boolean(selectedMember) || isSearching;
  const heading = getFeedHeading({
    activeTab,
    selectedMember,
    trimmedQuery,
    count: posts.length,
    total,
  });

  return (
    <section className="feed">
      <div className="feed-header">
        <h2>{heading}</h2>
        {selectedMember && onClearMember && (
          <button
            type="button"
            className="filter-chip"
            onClick={onClearMember}
            title="Bỏ lọc thành viên"
          >
            <span>Tác giả: {selectedMember.author}</span>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}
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
              {isLikedOnly && !isSearching && !selectedMember ? (
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              ) : (
                <>
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                  <path d="M8 11h6" />
                </>
              )}
            </svg>
          </div>
          {isLikedOnly && !isSearching && !selectedMember ? (
            <>
              <h3>Chưa có bài viết đã thích nào</h3>
              <p>
                Nhấn nút Thích ở bất kỳ bài viết nào để lưu lại vào mục này, kể cả
                khi bạn tải lại trang.
              </p>
              {onClearFilters && (
                <button
                  type="button"
                  className="empty-reset-btn"
                  onClick={onClearFilters}
                >
                  Xem tất cả bài viết
                </button>
              )}
            </>
          ) : hasAnyFilter ? (
            <>
              <h3>Không tìm thấy bài viết phù hợp</h3>
              <p>
                {isSearching
                  ? `Không có bài viết nào khớp với “${trimmedQuery}” trong bộ lọc hiện tại.`
                  : "Không có bài viết nào khớp với bộ lọc hiện tại."}
              </p>
              {onClearFilters && (
                <button
                  type="button"
                  className="empty-reset-btn"
                  onClick={onClearFilters}
                >
                  Xóa bộ lọc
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
