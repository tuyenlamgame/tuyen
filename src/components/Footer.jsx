import { useEffect, useState } from "react";

const FEEDBACK_STORAGE_KEY = "letters_social_feedbacks_v1";

function loadFeedbackCount() {
  try {
    const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function Footer() {
  const [feedback, setFeedback] = useState("");
  const [feedbackCount, setFeedbackCount] = useState(loadFeedbackCount);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    if (status.type !== "success") return undefined;
    const timer = window.setTimeout(() => setStatus({ type: "", text: "" }), 3000);
    return () => window.clearTimeout(timer);
  }, [status.type]);

  function handleScrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleFeedbackSubmit(event) {
    event.preventDefault();
    const cleanText = feedback.trim();
    if (cleanText.length < 4) {
      setStatus({
        type: "error",
        text: "Vui lòng nhập góp ý tối thiểu 4 ký tự.",
      });
      return;
    }

    try {
      const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const nextList = Array.isArray(list)
        ? [...list, { text: cleanText, createdAt: new Date().toISOString() }]
        : [{ text: cleanText, createdAt: new Date().toISOString() }];
      window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(nextList));
      setFeedbackCount(nextList.length);
    } catch {
      setFeedbackCount((prev) => prev + 1);
    }

    setFeedback("");
    setStatus({ type: "success", text: "Cảm ơn bạn đã gửi góp ý!" });
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-top-row">
          <p>
            © 2026 | Letters Social Mini · Đêm Hội Trăng Rằm · Lớp Ứng dụng Web
            {feedbackCount > 0 ? ` · ${feedbackCount} góp ý` : ""}
          </p>
          <button
            type="button"
            className="footer-top-btn"
            onClick={handleScrollTop}
          >
            ↑ Đầu trang
          </button>
        </div>

        <form className="footer-feedback-form" onSubmit={handleFeedbackSubmit} noValidate>
          <label htmlFor="footer-feedback-input" className="sr-only">
            Góp ý về trang web
          </label>
          <input
            id="footer-feedback-input"
            type="text"
            className="footer-feedback-input"
            value={feedback}
            maxLength={200}
            onChange={(event) => {
              setFeedback(event.target.value);
              if (status.type === "error") setStatus({ type: "", text: "" });
            }}
            placeholder="Gửi góp ý ngắn cho bảng tin lớp..."
          />
          <button type="submit" className="footer-feedback-btn">
            Gửi góp ý
          </button>
        </form>

        {status.text && (
          <p
            className={
              status.type === "error"
                ? "footer-feedback-status is-error"
                : "footer-feedback-status is-success"
            }
            role={status.type === "error" ? "alert" : "status"}
          >
            {status.text}
          </p>
        )}
      </div>
    </footer>
  );
}

export default Footer;
