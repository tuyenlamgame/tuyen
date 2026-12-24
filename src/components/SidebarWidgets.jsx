import { getInitials } from "../utils/postHelpers";
import { normalizeText } from "../utils/searchPosts";

function SidebarWidgets({
  currentUser,
  myPostsCount,
  onOpenAuth,
  onLogout,
  onSelectMyPosts,
  topPosts,
  onSelectTopPost,
  keywords,
  searchQuery,
  onSelectKeyword,
}) {
  const normalizedQuery = normalizeText(searchQuery).trim();

  return (
    <>
      <section className="panel-card" aria-label="Tài khoản">
        {currentUser ? (
          <>
            <div className="sidebar-auth-user">
              <span className="avatar avatar-sm" aria-hidden="true">
                {getInitials(currentUser.name)}
              </span>
              <div className="sidebar-auth-meta">
                <strong>{currentUser.name}</strong>
                <span>{currentUser.email}</span>
              </div>
            </div>
            <div className="sidebar-auth-actions">
              <button
                type="button"
                className="panel-action-btn"
                onClick={onSelectMyPosts}
              >
                Bài của tôi ({myPostsCount})
              </button>
              <button
                type="button"
                className="panel-reset-btn"
                onClick={onLogout}
              >
                Đăng xuất
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="panel-header">
              <div>
                <h2>Tài khoản</h2>
                <p className="panel-subtitle">
                  Đăng nhập để tự điền tên và quản lý bài viết của bạn
                </p>
              </div>
            </div>
            <div className="sidebar-auth-actions">
              <button
                type="button"
                className="panel-primary-btn"
                onClick={() => onOpenAuth("login")}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className="panel-action-btn"
                onClick={() => onOpenAuth("register")}
              >
                Đăng ký
              </button>
            </div>
          </>
        )}
      </section>

      <section className="panel-card" aria-label="Bài viết nổi bật">
        <div className="panel-header">
          <div>
            <h2>Bài viết nổi bật</h2>
            <p className="panel-subtitle">Bấm để chuyển tới bài viết</p>
          </div>
          <span className="panel-badge">{topPosts.length}</span>
        </div>

        <div className="top-posts-list">
          {topPosts.map((post, index) => (
            <button
              key={post.id}
              type="button"
              className="top-post-item"
              onClick={() => onSelectTopPost(post)}
            >
              <span className="top-post-rank">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="top-post-body">
                <span className="top-post-excerpt">{post.content}</span>
                <span className="top-post-meta">
                  {post.author} · {post.likes} thích
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-card" aria-label="Từ khóa gợi ý">
        <div className="panel-header">
          <div>
            <h2>Từ khóa gợi ý</h2>
            <p className="panel-subtitle">Chọn nhanh chủ đề cần tìm</p>
          </div>
        </div>

        <div className="keyword-cloud">
          {keywords.map((keyword) => {
            const isActive = normalizedQuery === normalizeText(keyword);
            return (
              <button
                key={keyword}
                type="button"
                className={isActive ? "keyword-chip is-active" : "keyword-chip"}
                aria-pressed={isActive}
                onClick={() => onSelectKeyword(isActive ? "" : keyword)}
              >
                {keyword}
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default SidebarWidgets;
