import { useEffect } from "react";
import PostCard from "./PostCard";

function getFeedHeading({
  activeTab,
  selectedTopic,
  selectedMember,
  trimmedQuery,
  count,
  total,
}) {
  if (activeTab === "saved") {
    return `Bài viết đã lưu (${count})`;
  }
  if (activeTab === "liked" && selectedMember) {
    return `Bài đã thích của ${selectedMember.author} (${count})`;
  }
  if (activeTab === "liked") {
    return `Bài viết đã thích (${count})`;
  }
  if (selectedMember) {
    return `Bài viết của ${selectedMember.author} (${count})`;
  }
  if (selectedTopic && selectedTopic !== "Tất cả") {
    return `Chủ đề ${selectedTopic} (${count})`;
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
  selectedTopic = "Tất cả",
  onlyLiked = false,
  selectedMember = null,
  searchQuery = "",
  currentUser = null,
  highlightedPostId = null,
  onLike,
  onSave,
  onDelete,
  onClearMember,
  onClearFilters,
}) {
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  const total = totalCount ?? posts.length;
  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;
  const isLikedOnly = activeTab === "liked" || onlyLiked;
  const isSavedOnly = activeTab === "saved";
  const hasTopicFilter = selectedTopic && selectedTopic !== "Tất cả";
  const hasAnyFilter =
    isLikedOnly || isSavedOnly || hasTopicFilter || Boolean(selectedMember) || isSearching;

  if (posts.length === 0) {
    return (
      <section className="feed">
        <div className="feed-empty empty-feed" role="status">
          {!hasAnyFilter ? (
            <>
              <h3>Bảng tin đang trống</h3>
              <p>Chưa có bài viết nào. Hãy đăng bài đầu tiên!</p>
            </>
          ) : isSavedOnly && !isSearching && !selectedMember && !hasTopicFilter ? (
            <>
              <h3>Chưa có bài viết đã lưu nào</h3>
              <p>Nhấn nút Lưu ở bất kỳ bài viết nào để xem lại sau.</p>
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
          ) : isLikedOnly && !isSearching && !selectedMember && !hasTopicFilter ? (
            <>
              <h3>Chưa có bài viết đã thích nào</h3>
              <p>Nhấn nút Thích ở bất kỳ bài viết nào để lưu lại vào mục này.</p>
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
          ) : (
            <>
              <h3>Không tìm thấy bài viết phù hợp</h3>
              <p>
                {isSearching
                  ? `Không có bài viết nào khớp với “${trimmedQuery}” trong bộ lọc hiện tại.`
                  : "Chưa có bài viết nào trong chủ đề hoặc bộ lọc hiện tại."}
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
          )}
        </div>
      </section>
    );
  }

  const heading = getFeedHeading({
    activeTab: isLikedOnly ? "liked" : activeTab,
    selectedTopic,
    selectedMember,
    trimmedQuery,
    count: posts.length,
    total,
  });

  return (
    <section className="feed">
      <div className="feed-header">
        <div className="feed-heading-group">
          <h2>{heading}</h2>
          <span className="feed-showing-count">
            Đang hiển thị {posts.length}/{total} bài viết
          </span>
        </div>
        <div className="feed-header-chips">
          {selectedMember && onClearMember && (
            <button
              type="button"
              className="filter-chip"
              onClick={onClearMember}
              title="Bỏ lọc thành viên"
            >
              <span>Tác giả: {selectedMember.author}</span>
              <span>✕</span>
            </button>
          )}
          {hasAnyFilter && onClearFilters && (
            <button
              type="button"
              className="filter-chip"
              onClick={onClearFilters}
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      <div className="feed-list">
        {posts.map((post) => {
          const canDelete = Boolean(
            post.isCustom ||
              (currentUser && post.authorEmail && post.authorEmail === currentUser.email)
          );
          return (
            <PostCard
              key={post.id}
              post={post}
              onLike={onLike}
              onSave={onSave}
              onDelete={onDelete}
              canDelete={canDelete}
              searchQuery={searchQuery}
              isFocused={post.id === highlightedPostId}
            />
          );
        })}
      </div>
    </section>
  );
}

export default NewsFeed;
