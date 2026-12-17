const CUSTOM_POSTS_KEY = "letters_social_custom_posts_v1";
const LIKED_IDS_KEY = "letters_social_liked_ids_v1";
const LAST_AUTHOR_KEY = "letters_social_last_author_v1";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson(key, fallback) {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Bỏ qua lỗi quota hoặc private mode của trình duyệt
  }
}

export function loadCustomPosts() {
  const parsed = readJson(CUSTOM_POSTS_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item) =>
      item &&
      (typeof item.id === "number" || typeof item.id === "string") &&
      typeof item.author === "string" &&
      typeof item.content === "string" &&
      typeof item.time === "string"
  );
}

export function saveCustomPosts(posts) {
  writeJson(CUSTOM_POSTS_KEY, posts);
}

export function loadLikedIds() {
  const parsed = readJson(LIKED_IDS_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((id) => typeof id === "number" || typeof id === "string");
}

export function saveLikedIds(ids) {
  writeJson(LIKED_IDS_KEY, ids);
}

export function loadLastAuthor() {
  if (!canUseStorage()) return "";
  try {
    return window.localStorage.getItem(LAST_AUTHOR_KEY) || "";
  } catch {
    return "";
  }
}

export function saveLastAuthor(author) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(LAST_AUTHOR_KEY, author);
  } catch {
    // Bỏ qua lỗi storage
  }
}
