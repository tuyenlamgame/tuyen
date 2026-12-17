function SearchBar({ value, onChange, onClear, inputRef }) {
  function handleKeyDown(event) {
    if (event.key === "Escape" && value) {
      event.preventDefault();
      onClear();
    }
  }

  function handleClearClick() {
    onClear();
    inputRef?.current?.focus();
  }

  return (
    <div className="search-box" role="search">
      <svg
        className="search-icon"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        ref={inputRef}
        type="text"
        className="search-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Tìm bài viết theo nội dung hoặc tác giả..."
        aria-label="Tìm kiếm bài viết"
      />
      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={handleClearClick}
          aria-label="Xóa từ khóa tìm kiếm"
          title="Xóa tìm kiếm"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default SearchBar;
