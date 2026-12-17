import { useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import OverviewStats from "./components/OverviewStats";
import PostComposer from "./components/PostComposer";
import SearchBar from "./components/SearchBar";
import NewsFeed from "./components/NewsFeed";
import MemberStats from "./components/MemberStats";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { filterPosts } from "./utils/searchPosts";
import {
  computeMemberStats,
  computeOverviewStats,
  formatCurrentTime,
} from "./utils/postHelpers";
import {
  loadCustomPosts,
  loadLastAuthor,
  loadLikedIds,
  saveCustomPosts,
  saveLastAuthor,
  saveLikedIds,
} from "./utils/postStorage";

function App() {
  const [customPosts, setCustomPosts] = useState(() => loadCustomPosts());
  const [likedIds, setLikedIds] = useState(() => loadLikedIds());
  const [defaultAuthor] = useState(() => loadLastAuthor());
  const [showFeed, setShowFeed] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedMemberKey, setSelectedMemberKey] = useState("");
  const searchInputRef = useRef(null);
  console.log("Render App");

  useEffect(() => {
    saveCustomPosts(customPosts);
  }, [customPosts]);

  useEffect(() => {
    saveLikedIds(likedIds);
  }, [likedIds]);

  const posts = useMemo(() => {
    const likedSet = new Set(likedIds);
    return [...customPosts, ...initialPosts].map((post) => {
      const isLiked = likedSet.has(post.id);
      return {
        ...post,
        liked: isLiked,
        likes: (Number(post.likes) || 0) + (isLiked ? 1 : 0),
      };
    });
  }, [customPosts, likedIds]);

  const overviewStats = useMemo(() => computeOverviewStats(posts), [posts]);
  const members = useMemo(() => computeMemberStats(posts), [posts]);

  const selectedMember = useMemo(
    () => members.find((member) => member.key === selectedMemberKey) || null,
    [members, selectedMemberKey]
  );

  const filteredPosts = useMemo(() => {
    let result = posts;
    if (activeTab === "liked") {
      result = result.filter((post) => post.liked);
    }
    if (selectedMemberKey) {
      result = result.filter(
        (post) => post.author.trim().toLowerCase() === selectedMemberKey
      );
    }
    return filterPosts(result, searchQuery);
  }, [posts, activeTab, selectedMemberKey, searchQuery]);

  function handleLike(id) {
    setLikedIds((prev) =>
      prev.includes(id)
        ? prev.filter((likedId) => likedId !== id)
        : [...prev, id]
    );
  }

  function handleCreatePost({ author, content }) {
    const newPost = {
      id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author,
      time: formatCurrentTime(),
      content,
      likes: 0,
    };
    setCustomPosts((prev) => [newPost, ...prev]);
    saveLastAuthor(author);
    setActiveTab("all");
    setSelectedMemberKey("");
    setSearchQuery("");
    if (!showFeed) {
      setShowFeed(true);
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
    if (!showFeed) {
      setShowFeed(true);
    }
  }

  function handleClearFilters() {
    setActiveTab("all");
    setSelectedMemberKey("");
    setSearchQuery("");
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <div className="app-shell">
      <Header />
      <main className="page">
        <OverviewStats
          stats={overviewStats}
          activeTab={activeTab}
          onSelectLikedTab={handleToggleLikedTab}
        />

        <div className="workspace-grid">
          <div className="feed-column">
            <PostComposer
              onCreatePost={handleCreatePost}
              defaultAuthor={defaultAuthor}
            />

            <div className="toolbar">
              <SearchBar
                value={searchQuery}
                onChange={handleSearchChange}
                onClear={handleClearSearch}
                inputRef={searchInputRef}
              />
              <button
                type="button"
                className="toggle-btn"
                onClick={() => setShowFeed((prev) => !prev)}
              >
                {showFeed ? (
                  <svg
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
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                    <line x1="2" x2="22" y1="2" y2="22" />
                  </svg>
                ) : (
                  <svg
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
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
                {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
              </button>
            </div>

            <div
              className="feed-tabs"
              role="tablist"
              aria-label="Chế độ hiển thị bài viết"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "all"}
                className={
                  activeTab === "all" ? "feed-tab is-active" : "feed-tab"
                }
                onClick={() => {
                  setActiveTab("all");
                  if (!showFeed) setShowFeed(true);
                }}
              >
                Tất cả ({overviewStats.totalPosts})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "liked"}
                className={
                  activeTab === "liked" ? "feed-tab is-active" : "feed-tab"
                }
                onClick={() => {
                  setActiveTab("liked");
                  if (!showFeed) setShowFeed(true);
                }}
              >
                Đã thích ({overviewStats.likedCount})
              </button>
            </div>

            {showFeed && (
              <NewsFeed
                posts={filteredPosts}
                totalCount={posts.length}
                activeTab={activeTab}
                selectedMember={selectedMember}
                searchQuery={searchQuery}
                onLike={handleLike}
                onClearMember={() => setSelectedMemberKey("")}
                onClearFilters={handleClearFilters}
              />
            )}
          </div>

          <aside className="sidebar-column" aria-label="Thống kê cộng đồng">
            <MemberStats
              members={members}
              selectedMemberKey={selectedMemberKey}
              onSelectMember={handleSelectMember}
            />
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
