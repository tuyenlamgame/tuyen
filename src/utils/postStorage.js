import { DEMO_USERS, toPublicUser } from "./auth";

const CUSTOM_POSTS_KEY = "letters_social_custom_posts_v1";
const LIKED_IDS_KEY = "letters_social_liked_ids_v1";
const SAVED_IDS_KEY = "letters_social_saved_ids_v1";
const LAST_AUTHOR_KEY = "letters_social_last_author_v1";
const USERS_KEY = "letters_social_users_v1";
const SESSION_KEY = "letters_social_session_v1";
const USER_LOCATIONS_KEY = "letters_social_user_locations_v1";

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

export function loadSavedIds() {
  const parsed = readJson(SAVED_IDS_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((id) => typeof id === "number" || typeof id === "string");
}

export function saveSavedIds(ids) {
  writeJson(SAVED_IDS_KEY, ids);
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

export function loadUsers() {
  const parsed = readJson(USERS_KEY, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return DEMO_USERS;
  const demoById = new Map(DEMO_USERS.map((user) => [user.id, user]));
  return parsed.map((user) => demoById.get(user.id) || user);
}

export function saveUsers(users) {
  writeJson(USERS_KEY, users);
}

export function loadSessionUser() {
  const parsed = readJson(SESSION_KEY, null);
  if (!parsed || !parsed.email || !parsed.name) return null;
  const matchedDemo = DEMO_USERS.find((user) => user.id === parsed.id);
  return toPublicUser(matchedDemo || parsed);
}

export function saveSessionUser(user) {
  if (!canUseStorage()) return;
  try {
    if (user) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Bỏ qua lỗi storage
  }
}

export function loadUserLocations() {
  const parsed = readJson(USER_LOCATIONS_KEY, {});
  return parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? parsed
    : {};
}

export function saveUserLocations(locations) {
  writeJson(USER_LOCATIONS_KEY, locations);
}
