/**
 * Chuẩn hóa chuỗi tiếng Việt (bỏ dấu, chuyển đ/Đ -> d, viết thường)
 * để hỗ trợ tìm kiếm không phân biệt hoa/thường và dấu thanh.
 */
export function normalizeText(text) {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

/**
 * Tách từ khóa tìm kiếm đã chuẩn hóa thành danh sách từ đơn.
 */
export function getSearchTerms(query) {
  const normalized = normalizeText(query).trim();
  if (!normalized) return [];
  return normalized.split(/\s+/).filter(Boolean);
}

/**
 * Lọc danh sách bài viết theo nội dung, tác giả hoặc chủ đề.
 */
export function filterPosts(posts, query) {
  const terms = getSearchTerms(query);
  if (terms.length === 0) return posts;

  return posts.filter((post) => {
    const normalizedAuthor = normalizeText(post.author);
    const normalizedContent = normalizeText(post.content);
    const normalizedTopic = normalizeText(post.topic);

    return terms.every(
      (term) =>
        normalizedAuthor.includes(term) ||
        normalizedContent.includes(term) ||
        normalizedTopic.includes(term)
    );
  });
}

/**
 * Tách văn bản thành các đoạn thường và đoạn trùng khớp từ khóa để tô sáng.
 */
export function getHighlightSegments(text, query) {
  const terms = getSearchTerms(query);
  if (!text || terms.length === 0) {
    return [{ text, match: false }];
  }

  let normalized = "";
  const indexMap = [];

  let i = 0;
  while (i < text.length) {
    const cp = text.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    const step = ch.length;
    const stripped = normalizeText(ch);

    if (stripped.length === 0) {
      if (indexMap.length > 0) {
        indexMap[indexMap.length - 1].end = i + step;
      }
    } else {
      for (let k = 0; k < stripped.length; k++) {
        normalized += stripped[k];
        indexMap.push({ start: i, end: i + step });
      }
    }

    i += step;
  }

  const collapsedPhrase = terms.join(" ");
  const searchTargets = Array.from(
    new Set(terms.length > 1 ? [collapsedPhrase, ...terms] : terms)
  );
  const ranges = [];

  for (const term of searchTargets) {
    let idx = normalized.indexOf(term);
    while (idx !== -1) {
      const start = indexMap[idx].start;
      const end = indexMap[idx + term.length - 1].end;
      ranges.push([start, end]);
      idx = normalized.indexOf(term, idx + term.length);
    }
  }

  if (ranges.length === 0) {
    return [{ text, match: false }];
  }

  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const merged = [ranges[0]];
  for (let r = 1; r < ranges.length; r++) {
    const [start, end] = ranges[r];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  const segments = [];
  let cursor = 0;

  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), match: false });
    }
    segments.push({ text: text.slice(start, end), match: true });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }

  return segments;
}
