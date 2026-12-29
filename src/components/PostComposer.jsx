import { useEffect, useState } from "react";

const MAX_CONTENT_LENGTH = 500;

function PostComposer({
  topics,
  currentUser,
  onCreatePost,
  onCancel,
  onOpenAuth,
  defaultAuthor = "",
  sending = false,
  sendError = "",
  attachedLocation = null,
  onClearAttachedLocation,
}) {
  const selectableTopics = topics.filter((topicItem) => topicItem !== "Tất cả");
  const [author, setAuthor] = useState(defaultAuthor);
  const [topic, setTopic] = useState(selectableTopics[0] || "Chia sẻ");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (!statusMessage) return undefined;
    const timer = window.setTimeout(() => setStatusMessage(""), 2600);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  async function submitPost() {
    if (sending) return;
    const trimmedAuthor = currentUser ? currentUser.name : author.trim();
    const trimmedContent = content.trim();

    if (!trimmedAuthor) {
      setError("Vui lòng nhập tên tác giả hoặc đăng nhập.");
      return;
    }
    if (trimmedContent.length < 6) {
      setError("Nội dung bài viết cần ít nhất 6 ký tự.");
      return;
    }

    setError("");
    const result = await onCreatePost({
      author: trimmedAuthor,
      topic,
      content: trimmedContent,
      location: attachedLocation,
    });

    if (result && !result.ok) {
      setError(result.error || "Gửi bài viết thất bại. Vui lòng thử lại.");
      return;
    }

    if (!currentUser) {
      setAuthor(trimmedAuthor);
    }
    setContent("");
    setStatusMessage("Đã đăng bài viết mới lên bảng tin.");
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitPost();
  }

  function handleKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      submitPost();
    }
  }

  return (
    <section className="composer-card" aria-label="Đăng bài viết mới">
      <div className="composer-header">
        <div className="composer-title">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <h2>Đăng bài viết mới</h2>
        </div>
        <span className="composer-counter">
          {content.length}/{MAX_CONTENT_LENGTH}
        </span>
      </div>

      <form className="composer-form" onSubmit={handleSubmit} noValidate>
        <div className="composer-row">
          <div className="composer-field composer-author-field">
            {currentUser ? (
              <div className="composer-signed-author">
                <span>Đăng với tư cách:</span>
                <strong>{currentUser.name}</strong>
              </div>
            ) : (
              <>
                <div className="composer-label-row">
                  <label htmlFor="post-author-input">Tên của bạn</label>
                  {onOpenAuth && (
                    <button
                      type="button"
                      className="composer-inline-login"
                      onClick={() => onOpenAuth("login")}
                    >
                      Đăng nhập nhanh
                    </button>
                  )}
                </div>
                <input
                  id="post-author-input"
                  type="text"
                  className="composer-input"
                  value={author}
                  maxLength={60}
                  onChange={(event) => {
                    setAuthor(event.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Tên của bạn (vd: Ngô Thanh Tuyền)"
                />
              </>
            )}
          </div>

          <div className="composer-field composer-topic-field">
            <label htmlFor="post-topic-select">Chủ đề</label>
            <select
              id="post-topic-select"
              className="composer-input"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
            >
              {selectableTopics.map((topicItem) => (
                <option key={topicItem} value={topicItem}>
                  {topicItem}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="composer-field">
          <label className="sr-only" htmlFor="post-content-input">
            Nội dung bài viết
          </label>
          <textarea
            id="post-content-input"
            className="composer-textarea"
            rows={3}
            value={content}
            maxLength={MAX_CONTENT_LENGTH}
            onChange={(event) => {
              setContent(event.target.value);
              if (error) setError("");
            }}
            onKeyDown={handleKeyDown}
            placeholder="Chia sẻ ghi chú học tập, câu hỏi hoặc cập nhật hôm nay..."
          />
        </div>

        {attachedLocation && (
          <div className="composer-location-pill">
            <span>
              Vị trí đính kèm:{" "}
              <strong>
                {Number(attachedLocation.lat).toFixed(5)},{" "}
                {Number(attachedLocation.lng).toFixed(5)}
              </strong>
            </span>
            {onClearAttachedLocation && (
              <button
                type="button"
                className="composer-location-remove"
                onClick={onClearAttachedLocation}
              >
                Gỡ vị trí
              </button>
            )}
          </div>
        )}

        <div className="composer-footer">
          <div className="composer-feedback" aria-live="polite">
            {error || sendError ? (
              <span className="composer-error" role="alert">
                {error || sendError}
              </span>
            ) : sending ? (
              <span className="composer-hint" role="status">
                Đang gửi bài viết lên API...
              </span>
            ) : statusMessage ? (
              <span className="composer-success">{statusMessage}</span>
            ) : (
              <span className="composer-hint">Mẹo: nhấn Ctrl + Enter để đăng nhanh</span>
            )}
          </div>
          <div className="composer-action-buttons">
            {onCancel && (
              <button
                type="button"
                className="composer-cancel-btn"
                onClick={onCancel}
                disabled={sending}
              >
                Đóng
              </button>
            )}
            <button type="submit" className="composer-submit-btn" disabled={sending}>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
              {sending ? "Đang gửi..." : "Đăng bài"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

export default PostComposer;
