import { useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import OverviewStats from "./components/OverviewStats";
import PostComposer from "./components/PostComposer";
import SearchBar from "./components/SearchBar";
import NewsFeed from "./components/NewsFeed";
import MemberStats from "./components/MemberStats";
import SidebarWidgets from "./components/SidebarWidgets";
import AuthModal from "./components/AuthModal";
import MapView from "./components/MapView";
import Footer from "./components/Footer";
import { initialPosts, POST_TOPICS, SUGGESTED_KEYWORDS } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";
import { authenticateUser, registerUser } from "./utils/auth";
import { filterPosts, normalizeText } from "./utils/searchPosts";
import {
  computeMemberStats,
  computeOverviewStats,
  formatCurrentTime,
  getTopPosts,
} from "./utils/postHelpers";
import {
  loadCustomPosts,
  loadLastAuthor,
  loadLikedIds,
  loadSavedIds,
  loadSessionUser,
  loadUserLocations,
  loadUsers,
  saveCustomPosts,
  saveLastAuthor,
  saveLikedIds,
  saveSavedIds,
  saveSessionUser,
  saveUserLocations,
  saveUsers,
} from "./utils/postStorage";
import { getUserRankInfo, requestCurrentLocation } from "./utils/locationHelpers";

function App() {
  const [customPosts, setCustomPosts] = useState(() => loadCustomPosts());
  const [apiPosts, setApiPosts] = useState([]);
  const [loadingApi, setLoadingApi] = useState(true);
  const [reloadingApi, setReloadingApi] = useState(false);
  const [apiError, setApiError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [likedIds, setLikedIds] = useState(() => loadLikedIds());
  const [savedIds, setSavedIds] = useState(() => loadSavedIds());
  const [users, setUsers] = useState(() => loadUsers());
  const [currentUser, setCurrentUser] = useState(() => loadSessionUser());
  const [userLocations, setUserLocations] = useState(() => loadUserLocations());
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [authModalMode, setAuthModalMode] = useState(null);
  const [defaultAuthor] = useState(() => loadLastAuthor());
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [postLocation, setPostLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [onlyLiked, setOnlyLiked] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedMemberKey, setSelectedMemberKey] = useState("");
  const [highlightedPostId, setHighlightedPostId] = useState(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    saveCustomPosts(customPosts);
  }, [customPosts]);

  useEffect(() => {
    saveLikedIds(likedIds);
  }, [likedIds]);

  useEffect(() => {
    saveSavedIds(savedIds);
  }, [savedIds]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  useEffect(() => {
    saveSessionUser(currentUser);
  }, [currentUser]);

  useEffect(() => {
    saveUserLocations(userLocations);
  }, [userLocations]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadInitialApiPosts() {
      try {
        setLoadingApi(true);
        setApiError("");
        const fetchedPosts = await getPosts(controller.signal);
        setApiPosts((prev) => {
          const existingIds = new Set(prev.map((post) => post.id));
          const uniqueNew = fetchedPosts.filter(
            (post) => !existingIds.has(post.id)
          );
          return [...prev, ...uniqueNew];
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setApiError(err.message || "Không tải được bài viết từ API.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingApi(false);
        }
      }
    }

    loadInitialApiPosts();
    return () => controller.abort();
  }, []);

  async function handleReloadApi() {
    if (reloadingApi || loadingApi) return;
    try {
      setReloadingApi(true);
      setApiError("");
      const fetchedPosts = await getPosts();
      setApiPosts((prev) => {
        const existingIds = new Set(prev.map((post) => post.id));
        const uniqueNew = fetchedPosts.filter(
          (post) => !existingIds.has(post.id)
        );
        return uniqueNew.length > 0 ? [...prev, ...uniqueNew] : prev;
      });
    } catch (err) {
      setApiError(err.message || "Không tải lại được bài viết từ API.");
    } finally {
      setReloadingApi(false);
    }
  }

  useEffect(() => {
    if (!highlightedPostId) return undefined;

    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(`post-${highlightedPostId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    const timer = window.setTimeout(() => {
      setHighlightedPostId(null);
    }, 1800);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [highlightedPostId]);

  const posts = useMemo(() => {
    const likedSet = new Set(likedIds);
    const savedSet = new Set(savedIds);

    return [...customPosts, ...initialPosts, ...apiPosts].map((post) => {
      const isLiked = likedSet.has(post.id);
      const isSaved = savedSet.has(post.id);
      return {
        ...post,
        liked: isLiked,
        saved: isSaved,
        likes: (Number(post.likes) || 0) + (isLiked ? 1 : 0),
      };
    });
  }, [customPosts, apiPosts, likedIds, savedIds]);

  const localPostsCount = customPosts.length + initialPosts.length;
  const apiPostsCount = apiPosts.length;

  const overviewStats = useMemo(() => computeOverviewStats(posts), [posts]);
  const members = useMemo(() => computeMemberStats(posts), [posts]);
  const topPosts = useMemo(() => getTopPosts(posts, 4), [posts]);

  const myRankInfo = useMemo(
    () => getUserRankInfo(members, currentUser),
    [members, currentUser]
  );

  const currentUserKey = currentUser
    ? currentUser.name.trim().toLowerCase()
    : "";

  const currentUserLocationKey = currentUser?.email
    ? currentUser.email.trim().toLowerCase()
    : "";

  const currentUserLocation = currentUserLocationKey
    ? userLocations[currentUserLocationKey] || null
    : null;

  const myPostsCount = useMemo(() => {
    if (!currentUser) return 0;
    const normName = normalizeText(currentUser.name);
    return posts.filter(
      (post) =>
        (post.authorEmail && post.authorEmail === currentUser.email) ||
        normalizeText(post.author) === normName
    ).length;
  }, [posts, currentUser]);

  const selectedMember = useMemo(
    () => members.find((member) => member.key === selectedMemberKey) || null,
    [members, selectedMemberKey]
  );

  const filteredPosts = useMemo(() => {
    let result = posts.filter((post) => {
      const matchesTopic =
        selectedTopic === "Tất cả" || post.topic === selectedTopic;
      const matchesLiked =
        (!onlyLiked && activeTab !== "liked") || Boolean(post.liked);
      const matchesSaved = activeTab !== "saved" || Boolean(post.saved);
      return matchesTopic && matchesLiked && matchesSaved;
    });

    if (selectedMemberKey) {
      result = result.filter(
        (post) => post.author.trim().toLowerCase() === selectedMemberKey
      );
    }

    result = filterPosts(result, searchQuery);

    if (sortBy === "popular") {
      return [...result].sort(
        (a, b) => (Number(b.likes) || 0) - (Number(a.likes) || 0)
      );
    }

    return result;
  }, [
    posts,
    selectedTopic,
    onlyLiked,
    activeTab,
    selectedMemberKey,
    searchQuery,
    sortBy,
  ]);

  function handleLogin({ email, password }) {
    const result = authenticateUser(users, email, password);
    if (result.ok) {
      setCurrentUser(result.user);
      setAuthModalMode(null);
    }
    return result;
  }

  function handleRegister(payload) {
    const result = registerUser(users, payload);
    if (result.ok) {
      setUsers(result.users);
      setCurrentUser(result.user);
      setAuthModalMode(null);
    }
    return result;
  }

  function handleLogout() {
    setCurrentUser(null);
    setLocationError("");
  }

  async function handleLocateMe() {
    if (!currentUserLocationKey || locating) return;
    try {
      setLocating(true);
      setLocationError("");
      const loc = await requestCurrentLocation();
      setUserLocations((prev) => ({
        ...prev,
        [currentUserLocationKey]: loc,
      }));
    } catch (err) {
      setLocationError(err.message || "Không thể lấy vị trí hiện tại.");
    } finally {
      setLocating(false);
    }
  }

  function handleClearLocation() {
    if (!currentUserLocationKey) return;
    setUserLocations((prev) => {
      const next = { ...prev };
      delete next[currentUserLocationKey];
      return next;
    });
    setLocationError("");
  }

  function handleLike(id) {
    setLikedIds((prev) =>
      prev.includes(id)
        ? prev.filter((likedId) => likedId !== id)
        : [...prev, id]
    );
  }

  function handleSave(id) {
    setSavedIds((prev) =>
      prev.includes(id)
        ? prev.filter((savedId) => savedId !== id)
        : [...prev, id]
    );
  }

  function handleDeletePost(id) {
    setCustomPosts((prev) => prev.filter((post) => post.id !== id));
    setLikedIds((prev) => prev.filter((likedId) => likedId !== id));
    setSavedIds((prev) => prev.filter((savedId) => savedId !== id));
  }

  async function handleCreatePost({ author, topic, content, location }) {
    try {
      setSending(true);
      setSendError("");
      await sendPost({ author, topic, content });
      const newId = `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newPost = {
        id: newId,
        author,
        authorEmail: currentUser?.email || null,
        topic: topic || "Chia sẻ",
        time: formatCurrentTime(),
        content,
        likes: 0,
        isCustom: true,
        ...(location ? { location: { lng: location.lng, lat: location.lat } } : {}),
      };
      setCustomPosts((prev) => [newPost, ...prev]);
      saveLastAuthor(author);
      setPostLocation(null);
      setShowForm(false);
      setActiveTab("all");
      setSelectedTopic("Tất cả");
      setOnlyLiked(false);
      setSelectedMemberKey("");
      setSearchQuery("");
      setSortBy("newest");
      setShowFeed(true);
      setHighlightedPostId(newId);
      return { ok: true };
    } catch (err) {
      const message = err.message || "Gửi bài viết thất bại";
      setSendError(message);
      return { ok: false, error: message };
    } finally {
      setSending(false);
    }
  }

  function handleSearchChange(nextQuery) {
    setSearchQuery(nextQuery);
    if (!showFeed && nextQuery.trim().length > 0) {
      setShowFeed(true);
    }
  }

  function handleClearSearch() {
    setSearchQuery("");
    searchInputRef.current?.focus();
  }

  function handleSelectMember(member) {
    setSelectedMemberKey(member ? member.key : "");
    if (!showFeed && member) {
      setShowFeed(true);
    }
  }

  function handleToggleLikedTab() {
    setActiveTab((prev) => (prev === "liked" ? "all" : "liked"));
    setOnlyLiked(false);
    if (!showFeed) {
      setShowFeed(true);
    }
  }

  function handleSelectMyPosts() {
    if (!currentUser) return;
    setActiveTab("all");
    setSelectedTopic("Tất cả");
    setOnlyLiked(false);
    setSelectedMemberKey(currentUser.name.trim().toLowerCase());
    setSearchQuery("");
    setShowFeed(true);
  }

  function handleSelectTopPost(post) {
    const isVisible = filteredPosts.some((item) => item.id === post.id);
    if (!isVisible) {
      handleClearFilters();
    }
    setShowFeed(true);
    setHighlightedPostId(post.id);
  }

  function handleClearFilters() {
    setActiveTab("all");
    setSelectedTopic("Tất cả");
    setOnlyLiked(false);
    setSelectedMemberKey("");
    setSearchQuery("");
  }

  useEffect(() => {
    document.title = `Letters Social · Đêm Hội Trăng Rằm (${posts.length} bài viết)`;
  }, [posts.length]);

  return (
    <div className="app-shell">
      <Header
        currentUser={currentUser}
        myRankInfo={myRankInfo}
        onOpenAuth={setAuthModalMode}
        onLogout={handleLogout}
      />

      <main className="page">
        <OverviewStats
          stats={overviewStats}
          activeTab={activeTab}
          onSelectLikedTab={handleToggleLikedTab}
        />

        <div className="workspace-grid">
          <div className="feed-column">
            <div className="composer-toggle-bar">
              <span className="composer-toggle-text">
                {currentUser
                  ? `Chia sẻ với tư cách ${currentUser.name}`
                  : "Chia sẻ ghi chú học tập hoặc câu hỏi mới"}
              </span>
              <button
                type="button"
                className={showForm ? "toggle-form-btn is-open" : "toggle-form-btn"}
                aria-expanded={showForm}
                onClick={() => setShowForm((v) => !v)}
              >
                {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
              </button>
            </div>

            {showForm && (
              <PostComposer
                topics={POST_TOPICS}
                currentUser={currentUser}
                onCreatePost={handleCreatePost}
                onCancel={() => {
                  setSendError("");
                  setShowForm(false);
                }}
                onOpenAuth={setAuthModalMode}
                defaultAuthor={defaultAuthor}
                sending={sending}
                sendError={sendError}
                attachedLocation={postLocation}
                onClearAttachedLocation={() => setPostLocation(null)}
              />
            )}

            <div className="toolbar">
              <SearchBar
                value={searchQuery}
                onChange={handleSearchChange}
                onClear={handleClearSearch}
                inputRef={searchInputRef}
              />
              {showFeed && (
                <select
                  aria-label="Sắp xếp bài viết"
                  className="sort-select"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  <option value="newest">Mới nhất</option>
                  <option value="popular">Nhiều lượt thích</option>
                </select>
              )}
              <button
                type="button"
                className="toggle-btn"
                onClick={() => setShowMap((v) => !v)}
              >
                {showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
              </button>
              <button
                type="button"
                className="toggle-btn"
                onClick={handleReloadApi}
                disabled={reloadingApi || loadingApi}
              >
                {reloadingApi ? "Đang tải lại..." : "Tải lại từ API"}
              </button>
              <button
                type="button"
                className="toggle-btn"
                onClick={() => setShowFeed((prev) => !prev)}
              >
                {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
              </button>
            </div>

            {showMap && (
              <section className="map-panel" aria-label="Bản đồ cộng đồng">
                <div className="map-panel-header">
                  <h2>Bản đồ cộng đồng Letters Social Mini</h2>
                  {selectedLocation && (
                    <button
                      type="button"
                      className="map-use-location-btn"
                      onClick={() => {
                        setPostLocation(selectedLocation);
                        setShowForm(true);
                      }}
                    >
                      Sử dụng vị trí này cho bài đăng
                    </button>
                  )}
                </div>
                <MapView
                  onLocationChange={setSelectedLocation}
                  initialLocation={selectedLocation}
                />
                {selectedLocation ? (
                  <p className="map-selected-coords">
                    Đã chọn: {selectedLocation.lat.toFixed(5)},{" "}
                    {selectedLocation.lng.toFixed(5)}
                  </p>
                ) : (
                  <p className="map-selected-coords">
                    Nhấn vào bản đồ để chọn vị trí.
                  </p>
                )}
              </section>
            )}

            {(loadingApi || apiError || localPostsCount > 0 || apiPostsCount > 0) && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  alignItems: "center",
                  fontSize: "0.9rem",
                  marginBottom: "12px",
                }}
              >
                {loadingApi && (
                  <span role="status">Đang tải bài viết từ API...</span>
                )}
                {apiError && (
                  <span role="alert" style={{ color: "#b91c1c" }}>
                    {apiError}. Đang dùng dữ liệu mẫu.
                  </span>
                )}
                {!loadingApi && (
                  <span style={{ opacity: 0.85 }}>
                    Bài cục bộ: <strong>{localPostsCount}</strong> · Bài API:{" "}
                    <strong>{apiPostsCount}</strong>
                  </span>
                )}
              </div>
            )}

            {showFeed && (
              <div className="filter-bar">
                <div className="feed-tabs" role="tablist" aria-label="Chế độ hiển thị bài viết">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "all"}
                    className={activeTab === "all" ? "feed-tab is-active" : "feed-tab"}
                    onClick={() => {
                      setActiveTab("all");
                      setOnlyLiked(false);
                    }}
                  >
                    Tất cả ({overviewStats.totalPosts})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "liked"}
                    className={activeTab === "liked" ? "feed-tab is-active" : "feed-tab"}
                    onClick={() => {
                      setActiveTab("liked");
                      setOnlyLiked(false);
                    }}
                  >
                    Đã thích ({overviewStats.likedCount})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "saved"}
                    className={activeTab === "saved" ? "feed-tab is-active" : "feed-tab"}
                    onClick={() => setActiveTab("saved")}
                  >
                    Đã lưu ({overviewStats.savedCount})
                  </button>
                </div>

                <div className="filter-controls-row">
                  <div className="topic-filter-group">
                    <label htmlFor="topic-filter">Chủ đề: </label>
                    <select
                      id="topic-filter"
                      className="topic-select"
                      value={selectedTopic}
                      onChange={(event) => setSelectedTopic(event.target.value)}
                    >
                      {POST_TOPICS.map((topicItem) => (
                        <option key={topicItem} value={topicItem}>
                          {topicItem}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="liked-only-checkbox">
                    <input
                      type="checkbox"
                      checked={onlyLiked}
                      onChange={(event) => {
                        setOnlyLiked(event.target.checked);
                        if (activeTab === "liked" && !event.target.checked) {
                          setActiveTab("all");
                        }
                      }}
                    />
                    <span>Chỉ xem bài đã thích</span>
                  </label>
                </div>
              </div>
            )}

            {showFeed ? (
              <NewsFeed
                posts={filteredPosts}
                totalCount={posts.length}
                activeTab={activeTab}
                selectedTopic={selectedTopic}
                onlyLiked={onlyLiked}
                selectedMember={selectedMember}
                searchQuery={searchQuery}
                currentUser={currentUser}
                highlightedPostId={highlightedPostId}
                onLike={handleLike}
                onSave={handleSave}
                onDelete={handleDeletePost}
                onClearMember={() => setSelectedMemberKey("")}
                onClearFilters={handleClearFilters}
              />
            ) : (
              <div className="feed-empty hidden-feed-box">
                <h3>Bảng tin đang được ẩn</h3>
                <p>Bấm &ldquo;Hiện bảng tin&rdquo; để xem lại {posts.length} bài viết.</p>
                <button
                  type="button"
                  className="empty-reset-btn"
                  onClick={() => setShowFeed(true)}
                >
                  Hiện bảng tin
                </button>
              </div>
            )}
          </div>

          <aside className="sidebar-column" aria-label="Tài khoản và thống kê">
            <SidebarWidgets
              currentUser={currentUser}
              myPostsCount={myPostsCount}
              myRankInfo={myRankInfo}
              userLocation={currentUserLocation}
              locating={locating}
              locationError={locationError}
              onLocateMe={handleLocateMe}
              onClearLocation={handleClearLocation}
              onOpenAuth={setAuthModalMode}
              onLogout={handleLogout}
              onSelectMyPosts={handleSelectMyPosts}
              topPosts={topPosts}
              onSelectTopPost={handleSelectTopPost}
              keywords={SUGGESTED_KEYWORDS}
              searchQuery={searchQuery}
              onSelectKeyword={(keyword) => {
                setSearchQuery(keyword);
                if (!showFeed) setShowFeed(true);
              }}
            />

            <MemberStats
              members={members}
              selectedMemberKey={selectedMemberKey}
              currentUserKey={currentUserKey}
              onSelectMember={handleSelectMember}
            />
          </aside>
        </div>
      </main>

      <Footer />

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      )}
    </div>
  );
}

export default App;
