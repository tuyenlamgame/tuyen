import { getInitials } from "../utils/postHelpers";

function MemberStats({ members, selectedMemberKey, onSelectMember }) {
  const maxPosts = members.reduce(
    (max, member) => Math.max(max, member.postCount),
    1
  );

  return (
    <section className="panel-card" aria-label="Thống kê thành viên">
      <div className="panel-header">
        <div>
          <h2>Thống kê thành viên</h2>
          <p className="panel-subtitle">
            {selectedMemberKey
              ? "Đang lọc theo thành viên đã chọn"
              : "Chọn thành viên để lọc bài viết"}
          </p>
        </div>
        {selectedMemberKey ? (
          <button
            type="button"
            className="panel-reset-btn"
            onClick={() => onSelectMember(null)}
          >
            Bỏ lọc
          </button>
        ) : (
          <span className="panel-badge">{members.length}</span>
        )}
      </div>

      <ul className="member-list">
        {members.map((member) => {
          const isSelected = selectedMemberKey === member.key;
          const barWidth = `${Math.round((member.postCount / maxPosts) * 100)}%`;

          return (
            <li key={member.key}>
              <button
                type="button"
                className={isSelected ? "member-row is-active" : "member-row"}
                onClick={() => onSelectMember(isSelected ? null : member)}
                aria-pressed={isSelected}
              >
                <div className="member-row-top">
                  <span className="member-info">
                    <span className="avatar avatar-sm" aria-hidden="true">
                      {getInitials(member.author)}
                    </span>
                    <span className="member-text">
                      <strong className="member-name">{member.author}</strong>
                      <span className="member-likes">
                        {member.totalLikes} lượt thích
                      </span>
                    </span>
                  </span>
                  <span className="member-count">{member.postCount} bài</span>
                </div>
                <span className="member-bar-track" aria-hidden="true">
                  <span
                    className="member-bar-fill"
                    style={{ width: barWidth }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default MemberStats;
