import { getInitials } from "../utils/postHelpers";

function LanternSvg({ className = "" }) {
  return (
    <svg
      className={`lantern-svg ${className}`}
      width="46"
      height="92"
      viewBox="0 0 46 92"
      fill="none"
      aria-hidden="true"
    >
      <line x1="23" y1="0" x2="23" y2="16" stroke="#f7c948" strokeWidth="2" />
      <rect x="16" y="15" width="14" height="5" rx="2" fill="#d9941e" />
      <ellipse cx="23" cy="39" rx="18" ry="20" fill="url(#lanternGlow)" />
      <path
        d="M23 19C14 19 8 28 8 39C8 50 14 59 23 59"
        stroke="#f7c948"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <path
        d="M23 19C32 19 38 28 38 39C38 50 32 59 23 59"
        stroke="#f7c948"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <line x1="23" y1="19" x2="23" y2="59" stroke="#f7c948" strokeWidth="1.1" strokeOpacity="0.55" />
      <rect x="16" y="58" width="14" height="5" rx="2" fill="#d9941e" />
      <line x1="23" y1="63" x2="23" y2="85" stroke="#f7c948" strokeWidth="2" />
      <line x1="19" y1="63" x2="17" y2="82" stroke="#f5b041" strokeWidth="1.4" />
      <line x1="27" y1="63" x2="29" y2="82" stroke="#f5b041" strokeWidth="1.4" />
      <circle cx="23" cy="65" r="2.2" fill="#f7c948" />
      <defs>
        <radialGradient
          id="lanternGlow"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(23 39) rotate(90) scale(22 20)"
        >
          <stop stopColor="#ffd166" />
          <stop offset="0.45" stopColor="#e63946" />
          <stop offset="1" stopColor="#9e1b22" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function StarLanternSvg({ className = "" }) {
  return (
    <svg
      className={`star-lantern-svg ${className}`}
      width="54"
      height="78"
      viewBox="0 0 54 78"
      fill="none"
      aria-hidden="true"
    >
      <line x1="27" y1="0" x2="27" y2="12" stroke="#FFD54F" strokeWidth="1.8" />
      <polygon
        points="27,10 32.5,24 47,25 35.8,34 39.2,49 27,40.5 14.8,49 18.2,34 7,25 21.5,24"
        fill="url(#starLanternFill)"
        stroke="#FFE082"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="27" cy="30" r="6" fill="#FFF8E1" opacity="0.88" />
      <circle cx="27" cy="30" r="2.8" fill="#B42318" opacity="0.8" />
      <line x1="27" y1="44" x2="27" y2="72" stroke="#FFD54F" strokeWidth="1.8" />
      <line x1="23" y1="47" x2="21" y2="68" stroke="#F4B400" strokeWidth="1.3" />
      <line x1="31" y1="47" x2="33" y2="68" stroke="#F4B400" strokeWidth="1.3" />
      <defs>
        <radialGradient
          id="starLanternFill"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(27 30) rotate(90) scale(20)"
        >
          <stop stopColor="#FFE082" />
          <stop offset="0.55" stopColor="#D93829" />
          <stop offset="1" stopColor="#8F1912" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Header({ currentUser, myRankInfo, onOpenAuth, onLogout }) {
  return (
    <header className="header">
      <div className="header-sky-decor" aria-hidden="true">
        <span className="moon-disc">
          <span className="moon-crater moon-crater-1" />
          <span className="moon-crater moon-crater-2" />
          <span className="moon-crater moon-crater-3" />
        </span>
        <span className="star star-1" />
        <span className="star star-2" />
        <span className="star star-3" />
        <span className="star star-4" />
        <span className="star star-5" />
        <span className="star star-6" />
        <span className="cloud cloud-left" />
        <span className="cloud cloud-right" />
        <LanternSvg className="lantern-left" />
        <StarLanternSvg className="star-lantern-left" />
        <StarLanternSvg className="star-lantern-right" />
        <LanternSvg className="lantern-right" />
      </div>

      <div className="header-inner">
        <div className="header-brand">
          <span className="festival-badge">Tết Trung Thu · Đêm Hội Trăng Rằm</span>
          <h1>Letters Social Mini</h1>
          <span className="header-rule" aria-hidden="true" />
          <p>Bảng tin lớp Ứng dụng Web · Cùng phá cỗ trông trăng</p>
        </div>

        <div className="header-auth">
          {currentUser ? (
            <div className="header-user-pill">
              <span className="header-user-avatar" aria-hidden="true">
                {getInitials(currentUser.name)}
              </span>
              <span className="header-user-meta">
                <span className="header-user-name">{currentUser.name}</span>
                {myRankInfo?.ranked && (
                  <span className="header-user-rank">
                    Hạng #{myRankInfo.rank}/{myRankInfo.totalMembers}
                  </span>
                )}
              </span>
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

      <svg
        className="header-wave-divider"
        viewBox="0 0 1440 36"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,18 C120,36 240,0 360,18 C480,36 600,0 720,18 C840,36 960,0 1080,18 C1200,36 1320,0 1440,18 L1440,36 L0,36 Z"
          fill="#FBF2DF"
        />
      </svg>
    </header>
  );
}

export default Header;
