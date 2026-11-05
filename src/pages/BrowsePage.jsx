import { useEffect, useMemo, useState } from "react";
import {
  ChevronRight,
  Dices,
  Film,
  Moon,
  Play,
  Search,
  Sparkles,
  Star,
  Sun,
  Tv,
  X,
} from "lucide-react";
import { tmdbFetch, BACKDROP_BASE } from "../lib/tmdb";
import { getDate, formatYear, getTitle } from "../lib/tmdbHelpers";
import { useModalScrollLock } from "../hooks/useModalScrollLock";
import DetailsModal from "../components/DetailsModal";
import MediaCard from "../components/MediaCard";
import SpinModal from "../components/SpinModal";

function BrowsePage({ theme, setTheme }) {
  const [type, setType] = useState("movie");
  const [items, setItems] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [query, setQuery] = useState("");
  const [searchMode, setSearchMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [spinOpen, setSpinOpen] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () =>
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleChange = (event) => {
      setSystemPrefersDark(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const isDark =
    theme === "dark" ||
    (theme === "auto" && systemPrefersDark);

  // Open the details modal for a title picked by the spin reel,
  // keeping the movie/tv type in sync with the picked item.
  function openSpinPick(item, contentType) {
    setSpinOpen(false);

    if (item && contentType) {
      setType(contentType);
      setSelected(item);
    }
  }

  // Lock page scrolling while modal is open
  useModalScrollLock(Boolean(selected || spinOpen));

  const endpoint =
    type === "movie"
      ? "/movie/popular"
      : "/tv/popular";

  const heading =
    type === "movie"
      ? "Popular movies"
      : "Popular TV shows";

  async function loadContent() {
    setLoading(true);
    setError("");

    try {
      const data = await tmdbFetch(endpoint, {
        page: 1,
      });

      const results = data.results || [];

      setItems(results);
      setFeatured(results[0] || null);
    } catch (err) {
      setError(err.message);
      setItems([]);
      setFeatured(null);
    } finally {
      setLoading(false);
    }
  }

  async function searchContent() {
    if (!query.trim()) {
      setSearchMode(false);
      loadContent();
      return;
    }

    setLoading(true);
    setSearchMode(true);
    setError("");

    try {
      const data = await tmdbFetch(`/search/${type}`, {
        query: query.trim(),
        page: 1,
        include_adult: "false",
      });
      setItems(data.results || []);
      setFeatured(null);
    } catch (err) {
      setError(err.message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setQuery("");
    setSearchMode(false);
    loadContent();
  }, [type]);

  const visibleItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.poster_path ||
          item.backdrop_path
      ),
    [items]
  );

  function cycleTheme() {
    setTheme((current) => {
      if (current === "dark") return "light";
      if (current === "light") return "auto";
      return "dark";
    });
  }

  return (
    <div
      className={`app-shell ${
        isDark ? "dark-mode" : "light-mode"
      }`}
    >
      <header className="topbar">
        {/* Left */}
        <a
          className="brand"
          href="#"
          aria-label="Frame home"
        >
          <span className="brand-mark">
            <Sparkles size={17} />
          </span>

          <span>frame</span>
        </a>

        {/* Middle */}
        <div className="topbar-center">
          <nav
            className="type-switcher"
            aria-label="Content type"
          >
            <button
              className={type === "movie" ? "active" : ""}
              onClick={() => setType("movie")}
            >
              <Film size={16} />
              Movies
            </button>

            <button
              className={type === "tv" ? "active" : ""}
              onClick={() => setType("tv")}
            >
              <Tv size={16} />
              TV Shows
            </button>
          </nav>

          <form
            className="search"
            onSubmit={(event) => {
              event.preventDefault();
              searchContent();
            }}
          >
            <Search size={17} />

            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${
                type === "movie" ? "movies" : "TV shows"
              }...`}
              aria-label="Search"
            />

            {query && (
              <button
                type="button"
                className="clear-search"
                onClick={() => {
                  setQuery("");
                  setSearchMode(false);
                  loadContent();
                }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </form>
        </div>

        {/* Right */}
        <button
          className="theme-toggle"
          onClick={cycleTheme}
          aria-label={`Theme: ${theme}. Click to change.`}
          title={`Theme: ${theme}`}
        >
          {theme === "dark" && <Moon size={18} />}
          {theme === "light" && <Sun size={18} />}
          {theme === "auto" && <span className="auto-icon">A</span>}
        </button>
      </header>

      {featured && !searchMode && (
        <section className="hero">
          <div
            className="hero-background"
            style={
              featured.backdrop_path
                ? { backgroundImage: `url(${BACKDROP_BASE}${featured.backdrop_path})` }
                : undefined
            }
          />
          <div className="hero-gradient" />
          <div className="hero-content">
            <div className="hero-copy">
              <span className="eyebrow">Trending now</span>
              <h1>{getTitle(featured, type)}</h1>
              <div className="hero-meta">
                <span>{formatYear(getDate(featured, type))}</span>
                <span>•</span>
                <span>
                  <Star size={14} fill="currentColor" />{" "}
                  {featured.vote_average?.toFixed(1)}
                </span>
              </div>
              <p>
                {featured.overview ||
                  "Discover something worth watching tonight."}
              </p>
              <button
                className="primary-button"
                onClick={() => setSelected(featured)}
              >
                <Play size={16} fill="currentColor" />
                View details
              </button>
            </div>
          </div>
        </section>
      )}

      <main className="content">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {searchMode
                ? "Search results"
                : "Discover"}
            </span>

            <h2>
              {searchMode
                ? `Results for “${query}”`
                : heading}
            </h2>
          </div>

          {!searchMode && (
            <div className="heading-actions">
              <button
                className="primary-button spin-entry"
                onClick={() => setSpinOpen(true)}
              >
                <Dices size={16} />
                Surprise me
              </button>

              <button
                className="text-button"
                onClick={loadContent}
              >
                Refresh
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>

        {error ? (
          <div className="error-card">
            <div>
              <strong>Connect to TMDB</strong>

              <p>{error}</p>

              <p className="error-hint">
                Add{" "}
                <code>
                  VITE_TMDB_API_KEY=[insert key]
                </code>{" "}
                to your <code>.env</code> file, then
                restart the dev server.
              </p>
            </div>
          </div>
        ) : loading ? (
          <div className="media-grid">
            {Array.from({ length: 8 }).map(
              (_, index) => (
                <div
                  className="skeleton-card"
                  key={index}
                >
                  <div className="skeleton-poster" />

                  <div className="skeleton-line wide" />

                  <div className="skeleton-line" />
                </div>
              )
            )}
          </div>
        ) : visibleItems.length ? (
          <div className="media-grid">
            {visibleItems.map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                type={type}
                onOpen={setSelected}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={28} />

            <h3>No titles found</h3>

            <p>Try another search.</p>
          </div>
        )}

        <footer>
          <span>Frame</span>
          <span>•</span>
          <span>
            This product uses the TMDB API but is not
            endorsed or certified by TMDB.
          </span>
        </footer>
      </main>

      <DetailsModal
        item={selected}
        type={type}
        onClose={() => setSelected(null)}
      />

      <SpinModal
        open={spinOpen}
        onClose={() => setSpinOpen(false)}
        onViewDetails={openSpinPick}
      />
    </div>
  );
}

export default BrowsePage;
