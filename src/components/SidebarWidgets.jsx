import { getInitials } from "../utils/postHelpers";
import { normalizeText } from "../utils/searchPosts";
import {
  formatCoordinates,
  formatLocationTime,
} from "../utils/locationHelpers";

function SidebarWidgets({
  currentUser,
  myPostsCount,
  myRankInfo,
  userLocation,
  locating,
  locationError,
  onLocateMe,
  onClearLocation,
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
      <section className="panel-card account-panel" aria-label="Tài khoản và vị trí">
        {currentUser ? (
          <>
            <div className="sidebar-auth-user">
              <span className="avatar avatar-sm avatar-moon" aria-hidden="true">
                {getInitials(currentUser.name)}
              </span>
              <div className="sidebar-auth-meta">
                <strong>{currentUser.name}</strong>
                <span>{currentUser.email}</span>
              </div>
            </div>

            <div className="my-position-card" aria-label="Vị trí của bản thân">
              <div className="my-position-header">
                <span className="my-position-title">
                  <svg
                    width="14"
                    height="14"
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
                  Vị trí của bạn
                </span>
                {myRankInfo?.ranked ? (
                  <span className="rank-pill">
                    Hạng #{myRankInfo.rank}/{myRankInfo.totalMembers}
                  </span>
                ) : (
                  <span className="rank-pill is-unranked">Chưa xếp hạng</span>
                )}
              </div>

              {myRankInfo && (
                <p className="my-rank-summary">
                  {myRankInfo.ranked
                    ? `${myRankInfo.postCount} bài viết · ${myRankInfo.totalLikes} lượt thích`
                    : "Hãy đăng bài đầu tiên để lên bảng xếp hạng."}
                </p>
              )}

              {userLocation ? (
                <div className="my-geo-box">
                  <div className="my-geo-map-frame">
                    <iframe
                      title={`Bản đồ vị trí của ${currentUser.name}`}
                      className="my-geo-map-iframe"
                      loading="lazy"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
                        `${userLocation.lng - 0.008},${userLocation.lat - 0.005},${
                          userLocation.lng + 0.008
                        },${userLocation.lat + 0.005}`
                      )}&layer=mapnik&marker=${encodeURIComponent(
                        `${userLocation.lat},${userLocation.lng}`
                      )}`}
                    />
                  </div>
                  <p className="my-geo-address">
                    {userLocation.address || "Đã lưu tọa độ GPS"}
                  </p>
                  <p className="my-geo-coords">
                    {formatCoordinates(userLocation.lat, userLocation.lng)}
                    {userLocation.accuracy ? ` · ±${userLocation.accuracy}m` : ""}
                  </p>
                  <div className="my-geo-meta-row">
                    <span>
                      Cập nhật: {formatLocationTime(userLocation.updatedAt)}
                    </span>
                    <a
                      className="my-geo-map-link"
                      href={`https://www.google.com/maps?q=${encodeURIComponent(
                        `${userLocation.lat},${userLocation.lng}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Mở bản đồ ↗
                    </a>
                  </div>
                </div>
              ) : (
                <p className="my-geo-empty">
                  Chưa chia sẻ vị trí địa lý cho tài khoản này.
                </p>
              )}

              {locationError && (
                <p className="my-geo-error" role="alert">
                  {locationError}
                </p>
              )}

              <div className="my-geo-actions">
                <button
                  type="button"
                  className="panel-primary-btn"
                  onClick={onLocateMe}
                  disabled={locating}
                >
                  {locating
                    ? "Đang định vị..."
                    : userLocation
                      ? "Cập nhật vị trí"
                      : "Xem vị trí hiện tại"}
                </button>
                {userLocation && (
                  <button
                    type="button"
                    className="panel-reset-btn"
                    onClick={onClearLocation}
                  >
                    Xóa
                  </button>
                )}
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
                <h2>Tài khoản &amp; Vị trí</h2>
                <p className="panel-subtitle">
                  Đăng nhập để xem thứ hạng thành viên và vị trí địa lý của riêng bạn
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
