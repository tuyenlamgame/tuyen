import { useEffect, useState } from "react";

const MAX_CONTENT_LENGTH = 500;

function PostComposer({ onCreatePost, defaultAuthor = "" }) {
  const [author, setAuthor] = useState(defaultAuthor);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (!statusMessage) return undefined;
    const timer = window.setTimeout(() => setStatusMessage(""), 2600);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  function submitPost() {
    const trimmedAuthor = author.trim();
    const trimmedContent = content.trim();

    if (!trimmedAuthor) {
      setError("Vui lòng nhập tên tác giả.");
      return;
    }
    if (!trimmedContent) {
      setError("Vui lòng nhập nội dung bài viết.");
      return;
    }

    onCreatePost({ author: trimmedAuthor, content: trimmedContent });
    setAuthor(trimmedAuthor);
    setContent("");
    setError("");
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
        <div className="composer-field">
          <label className="sr-only" htmlFor="post-author-input">
            Tên tác giả
          </label>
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
            placeholder="Tên của bạn (vd: Nguyễn Minh Anh)"
          />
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

        <div className="composer-footer">
          <div className="composer-feedback" aria-live="polite">
            {error ? (
              <span className="composer-error">{error}</span>
            ) : statusMessage ? (
              <span className="composer-success">{statusMessage}</span>
            ) : (
              <span className="composer-hint">Mẹo: nhấn Ctrl + Enter để đăng nhanh</span>
            )}
          </div>
          <button type="submit" className="composer-submit-btn">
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
            Đăng bài
          </button>
        </div>
      </form>
    </section>
  );
}

export default PostComposer;
