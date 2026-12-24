/**
 * Lấy 2 chữ cái đầu từ tên tác giả để hiển thị trên avatar.
 */
export function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Định dạng giờ hiện tại theo chuẩn HH:mm.
 */
export function formatCurrentTime(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/**
 * Tổng hợp thống kê theo từng thành viên (số bài viết và tổng lượt thích).
 */
export function computeMemberStats(posts) {
  const memberMap = new Map();

  for (const post of posts) {
    const cleanAuthor = String(post.author || "").trim();
    if (!cleanAuthor) continue;

    const key = cleanAuthor.toLowerCase();
    const existing = memberMap.get(key);
    if (existing) {
      existing.postCount += 1;
      existing.totalLikes += Number(post.likes) || 0;
    } else {
      memberMap.set(key, {
        key,
        author: cleanAuthor,
        postCount: 1,
        totalLikes: Number(post.likes) || 0,
      });
    }
  }

  return Array.from(memberMap.values()).sort(
    (a, b) =>
      b.postCount - a.postCount ||
      b.totalLikes - a.totalLikes ||
      a.author.localeCompare(b.author, "vi")
  );
}

/**
 * Tính các chỉ số tổng quan cho bảng tin.
 */
export function computeOverviewStats(posts) {
  let totalLikes = 0;
  let likedCount = 0;
  let savedCount = 0;
  const members = new Set();

  for (const post of posts) {
    totalLikes += Number(post.likes) || 0;
    if (post.liked) likedCount += 1;
    if (post.saved) savedCount += 1;
    const cleanAuthor = String(post.author || "").trim().toLowerCase();
    if (cleanAuthor) members.add(cleanAuthor);
  }

  return {
    totalPosts: posts.length,
    totalLikes,
    likedCount,
    savedCount,
    memberCount: members.size,
  };
}

/**
 * Lấy top bài viết có lượt thích cao nhất.
 */
export function getTopPosts(posts, limit = 4) {
  return [...posts]
    .sort((a, b) => (Number(b.likes) || 0) - (Number(a.likes) || 0))
    .slice(0, limit);
}
