function OverviewStats({ stats, activeTab, onSelectLikedTab }) {
  const isLikedView = activeTab === "liked";

  return (
    <section className="overview-grid" aria-label="Tổng quan bảng tin">
      <div className="stat-card">
        <div className="stat-icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" x2="16" y1="13" y2="13" />
            <line x1="8" x2="14" y1="17" y2="17" />
          </svg>
        </div>
        <div className="stat-body">
          <span className="stat-label">Tổng bài viết</span>
          <strong className="stat-value">{stats.totalPosts}</strong>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </div>
        <div className="stat-body">
          <span className="stat-label">Tổng lượt thích</span>
          <strong className="stat-value">{stats.totalLikes}</strong>
        </div>
      </div>

      <button
        type="button"
        className={isLikedView ? "stat-card stat-card-action is-active" : "stat-card stat-card-action"}
        onClick={onSelectLikedTab}
        aria-pressed={isLikedView}
      >
        <div className="stat-icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={stats.likedCount > 0 ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
          </svg>
        </div>
        <div className="stat-body">
          <span className="stat-label">Đã thích (đã lưu)</span>
          <strong className="stat-value">{stats.likedCount}</strong>
        </div>
      </button>

      <div className="stat-card">
        <div className="stat-icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <div className="stat-body">
          <span className="stat-label">Thành viên</span>
          <strong className="stat-value">{stats.memberCount}</strong>
        </div>
      </div>
    </section>
  );
}

export default OverviewStats;
