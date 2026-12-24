import { getInitials } from "../utils/postHelpers";

function Header({ currentUser, onOpenAuth, onLogout }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <h1>Letters Social Mini</h1>
          <span className="header-rule" aria-hidden="true" />
          <p>Bảng tin lớp Ứng dụng Web</p>
        </div>

        <div className="header-auth">
          {currentUser ? (
            <div className="header-user-pill">
              <span className="header-user-avatar" aria-hidden="true">
                {getInitials(currentUser.name)}
              </span>
              <span className="header-user-name">{currentUser.name}</span>
              <button
                type="button"
                className="header-logout-btn"
                onClick={onLogout}
                title="Đăng xuất"
                aria-label="Đăng xuất"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="header-auth-actions">
              <button
                type="button"
                className="header-login-btn"
                onClick={() => onOpenAuth("login")}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className="header-register-btn"
                onClick={() => onOpenAuth("register")}
              >
                Đăng ký
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
