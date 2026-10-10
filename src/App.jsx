import React, { useEffect, useMemo, useState } from "react";
import {
  Film,
  Tv,
  Search,
  Sparkles,
  Star,
  ChevronRight,
  Play,
  X,
  Sun,
  Moon,
  Dices,
  Shuffle,
} from "lucide-react";

const SPIN_POOL = [
  { key: "trending-movies", path: "/trending/movie/week", type: "movie" },
  { key: "trending-tv", path: "/trending/tv/week", type: "tv" },
  { key: "popular-movies", path: "/movie/popular", type: "movie" },
  { key: "popular-tv", path: "/tv/popular", type: "tv" },
  { key: "top-rated-movies", path: "/movie/top_rated", type: "movie" },
  { key: "top-rated-tv", path: "/tv/top_rated", type: "tv" },
  { key: "now-playing", path: "/movie/now_playing", type: "movie" },
  { key: "airing-tv", path: "/tv/on_the_air", type: "tv" },
  { key: "upcoming-movies", path: "/movie/upcoming", type: "movie" },
  { key: "discover-comedy", path: "/discover/movie", genre: 35, type: "movie" },
  { key: "discover-horror", path: "/discover/movie", genre: 27, type: "movie" },
  { key: "discover-animation", path: "/discover/movie", genre: 16, type: "movie" },
  { key: "discover-documentary", path: "/discover/movie", genre: 99, type: "movie" },
  { key: "discover-scifi-tv", path: "/discover/tv", genre: 10765, type: "tv" },
  { key: "discover-romance", path: "/discover/movie", genre: 10749, type: "movie" },
  { key: "discover-thriller", path: "/discover/movie", genre: 53, type: "movie" },
];

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

async function tmdbFetch(path, params = {}) {
  if (!API_KEY || API_KEY === "[insert key]") {
    throw new Error("TMDB API key is missing. Add it to your .env file.");
  }

  const query = new URLSearchParams({
    language: "en-US",
    ...params,
  });

  const response = await fetch(`${API_BASE}${path}?${query}`, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status}).`);
  }

  return response.json();
}

function getTitle(item, type) {
  return type === "movie" ? item.title : item.name;
}

/* ------------------------------------------------------------------ */
/*  SPIN                                                               */
/* ------------------------------------------------------------------ */

const SPIN_DURATION = 3800;

function pickRandom(entries) {
  return entries[Math.floor(Math.random() * entries.length)] || null;
}

function SpinModal({ open, onClose, onViewDetails }) {
  const [pool, setPool] = useState([]);

  const [current, setCurrent] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [loadingPool, setLoadingPool] = useState(true);
  const [error, setError] = useState("");

  // Load random pools of movies and TV shows each time the spin opens
  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function loadPools() {
      setLoadingPool(true);
      setError("");

      const buckets = await Promise.all(
        SPIN_POOL.map(async ({ path, type, genre }) => {
          try {
            const params = {};

            if (genre) {
              params.with_genres = genre;
            }

            const data = await tmdbFetch(path, {
              page: 1,
              sort_by: "popularity.desc",
              ...params,
            });
            return (data.results || []).map((item) => ({ item, type }));
          } catch {
            return [];
          }
        })
      );

      if (cancelled) return;

      const flat = buckets.flat();

      setPool(flat);
      setLoadingPool(false);
      setCurrent(flat.length ? pickRandom(flat) : null);

      if (!flat.length) {
        setError("TMDB returned no titles to spin on.");
      }
    }

    loadPools();

    return () => {
      cancelled = true;
    };
  }, [open]);

  // Stop any in-flight spin when the modal closes
  useEffect(() => {
    if (!open) {
      setSpinning(false);
    }
  }, [open]);

  if (!open) return null;

  function spin() {
    if (!pool.length || spinning) return;

    setSpinning(true);
    setError("");

    const finalEntry = pickRandom(pool);

    const interval = setInterval(() => {
      setCurrent(pickRandom(pool));
    }, 70);

    setTimeout(() => {
      clearInterval(interval);
      setCurrent(finalEntry);
      setSpinning(false);
    }, SPIN_DURATION);
  }

  const displayed = current?.item || null;
  const displayedType = current?.type || "movie";

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal spin-modal"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="spin-head">
          <span className="eyebrow">Surprise spin</span>

          <h2>Feeling lucky?</h2>

          <p>
            Randomly pulls from trending, top-rated, and genre pools of
            movies and TV shows.
          </p>
        </div>

        <div className="spin-body">
          {error ? (
            <div className="error-card spin-error">
              <div>
                <strong>Couldn’t load the spin pool</strong>

                <p>{error}</p>
              </div>
            </div>
          ) : loadingPool || !pool.length ? (
            <div className="trailer-placeholder spin-loading">
              <div className="trailer-spinner" />

              <span>Loading the spin pool...</span>
            </div>
          ) : (
            <>
              <div className="reel-window">
                <div
                  className={`reel ${spinning ? "reel-spinning" : ""}`}
                >
                  {!current ? (
                    <div className="reel-idle">
                      <Shuffle size={30} />

                      <p>Ready when you are.</p>
                    </div>
                  ) : (
                    <div className="reel-card">
                      <div className="poster-wrap reel-poster">
                        {displayed.poster_path ? (
                          <img
                            className="poster"
                            src={`${IMAGE_BASE}${displayed.poster_path}`}
                            alt=""
                          />
                        ) : (
                          <div className="poster-fallback">
                            {displayedType === "movie" ? (
                              <Film size={30} />
                            ) : (
                              <Tv size={30} />
                            )}
                          </div>
                        )}

                        <span className="rating">
                          <Star size={12} fill="currentColor" />
                          {displayed.vote_average?.toFixed(1) || "NR"}
                        </span>
                      </div>

                      <div className="reel-copy">
                        <span className="eyebrow">
                          {displayedType === "movie"
                            ? "Movie"
                            : "TV Series"}
                        </span>

                        <h3>{getTitle(displayed, displayedType)}</h3>

                        <p>
                          {formatYear(getDate(displayed, displayedType))}
                        </p>

                        {!spinning && (
                          <span className="spin-verdict">
                            Your roll has landed!
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="spin-actions">
                <button
                  className="primary-button spin-btn"
                  onClick={spin}
                  disabled={spinning}
                >
                  <Dices size={16} />
                  {spinning ? "Spinning..." : "Spin"}
                </button>

                {current && !spinning && (
                  <button
                    className="secondary-button"
                    onClick={() => onViewDetails(current.item, current.type)}
                  >
                    <Play size={16} fill="currentColor" />
                    View details
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function getDate(item, type) {
  return type === "movie" ? item.release_date : item.first_air_date;
}

function formatYear(date) {
  return date ? date.slice(0, 4) : "—";
}

function MediaCard({ item, type, onOpen }) {
  const title = getTitle(item, type);

  return (
    <button
      className="media-card"
      onClick={() => onOpen(item)}
      aria-label={`Open ${title}`}
    >
      <div className="poster-wrap">
        {item.poster_path ? (
          <img
            className="poster"
            src={`${IMAGE_BASE}${item.poster_path}`}
            alt=""
            loading="lazy"
          />
        ) : (
          <div className="poster-fallback">
            {type === "movie" ? <Film size={30} /> : <Tv size={30} />}
          </div>
        )}

        <div className="poster-overlay">
          <span className="play-button">
            <Play size={16} fill="currentColor" />
          </span>
        </div>

        <span className="rating">
          <Star size={12} fill="currentColor" />
          {item.vote_average ? item.vote_average.toFixed(1) : "NR"}
        </span>
      </div>

      <div className="card-copy">
        <h3>{title}</h3>
        <p>{formatYear(getDate(item, type))}</p>
      </div>
    </button>
  );
}

function DetailsModal({ item, type, onClose }) {
  const [trailer, setTrailer] = useState(null);
  const [trailerLoading, setTrailerLoading] = useState(true);

  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(true);

  const [cast, setCast] = useState([]);
  const [castLoading, setCastLoading] = useState(true);

  const [translations, setTranslations] = useState([]);
  const [translationsLoading, setTranslationsLoading] = useState(true);
  
  // Load full title details
  useEffect(() => {
    if (!item) return;

    let cancelled = false;

    async function loadDetails() {
      setDetailsLoading(true);

      try {
        const data = await tmdbFetch(`/${type}/${item.id}`);

        if (!cancelled) {
          setDetails(data);
        }
      } catch (err) {
        if (!cancelled) {
          setDetails(null);
        }
      } finally {
        if (!cancelled) {
          setDetailsLoading(false);
        }
      }
    }

    loadDetails();

    return () => {
      cancelled = true;
    };
  }, [item, type]);

  // Load trailer
  useEffect(() => {
    if (!item) return;

    let cancelled = false;

    async function loadTrailer() {
      setTrailerLoading(true);
      setTrailer(null);

      try {
        const data = await tmdbFetch(`/${type}/${item.id}/videos`);
        const videos = data.results || [];

        const selectedTrailer =
          videos.find(
            (video) =>
              video.site === "YouTube" &&
              video.type === "Trailer" &&
              video.official
          ) ||
          videos.find(
            (video) =>
              video.site === "YouTube" &&
              video.type === "Trailer"
          ) ||
          videos.find(
            (video) =>
              video.site === "YouTube" &&
              video.type === "Teaser"
          );

        if (!cancelled) {
          setTrailer(selectedTrailer || null);
        }
      } catch (err) {
        if (!cancelled) {
          setTrailer(null);
        }
      } finally {
        if (!cancelled) {
          setTrailerLoading(false);
        }
      }
    }

    loadTrailer();

    return () => {
      cancelled = true;
    };
  }, [item, type]);

  // Load cast
  useEffect(() => {
    if (!item) return;

    let cancelled = false;

    async function loadCast() {
      setCastLoading(true);
      setCast([]);

      try {
        const data = await tmdbFetch(`/${type}/${item.id}/credits`);

        if (!cancelled) {
          setCast((data.cast || []).slice(0, 12));
        }
      } catch (err) {
        if (!cancelled) {
          setCast([]);
        }
      } finally {
        if (!cancelled) {
          setCastLoading(false);
        }
      }
    }

    loadCast();

    return () => {
      cancelled = true;
    };
  }, [item, type]);

  // Load translations
  useEffect(() => {
    if (!item) return;

    let cancelled = false;

    async function loadTranslations() {
      setTranslationsLoading(true);
      setTranslations([]);

      try {
        const data = await tmdbFetch(
          `/${type}/${item.id}/translations`
        );

        const results = (data.translations || [])
          .filter((translation) => {
            const title =
              type === "movie"
                ? translation.data?.title
                : translation.data?.name;

            return title;
          })
          .sort((a, b) =>
            a.name.localeCompare(b.name)
          );

        if (!cancelled) {
          setTranslations(results);
        }
      } catch (err) {
        if (!cancelled) {
          setTranslations([]);
        }
      } finally {
        if (!cancelled) {
          setTranslationsLoading(false);
        }
      }
    }

    loadTranslations();

    return () => {
      cancelled = true;
    };
  }, [item, type]);

  if (!item) return null;

  const title = getTitle(item, type);
  const date = getDate(item, type);

  const description =
    item.overview || "No overview is available for this title.";

  const productionCompanies =
    details?.production_companies?.filter(
      (company) => company.name
    ) || [];

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div
          className="modal-art"
          style={
            item.backdrop_path
              ? {
                  backgroundImage: `url(${BACKDROP_BASE}${item.backdrop_path})`,
                }
              : undefined
          }
        >
          <div className="modal-art-shade" />

          <div className="modal-title">
            <span className="eyebrow">
              {type === "movie" ? "Movie" : "TV Series"}
            </span>

            <h2>{title}</h2>
          </div>
        </div>

        <div className="modal-body">
          {/* Trailer */}
          <div className="trailer-section">
            <span className="trailer-label">Trailer</span>

            {trailerLoading ? (
              <div className="trailer-placeholder">
                <div className="trailer-spinner" />
                <span>Loading trailer...</span>
              </div>
            ) : trailer ? (
              <div className="trailer-player">
                <iframe
                  src={`https://www.youtube.com/embed/${trailer.key}`}
                  title={`${title} trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="trailer-placeholder">
                <Play size={22} />
                <span>No trailer available</span>
              </div>
            )}
          </div>

          {/* Year + Rating */}
          <div className="detail-meta">
            <span>{formatYear(date)}</span>

            <span>•</span>

            <span>
              <Star size={14} fill="currentColor" />
              {item.vote_average?.toFixed(1) || "NR"}
            </span>
          </div>

          {/* Description */}
          <p>{description}</p>

          {/* Languages */}
          {!detailsLoading && details?.spoken_languages?.length > 0 && (
            <div className="languages-section">
              <span className="production-label">
                Languages
              </span>

              <div className="languages-list">
                {details.spoken_languages.map((language) => (
                  <span
                    className="language-pill"
                    key={language.iso_639_1}
                  >
                    {language.english_name || language.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Translations */}
          {!translationsLoading && translations.length > 0 && (
            <div className="translations-section">
              <span className="production-label">
                Translations
              </span>

              <div className="translations-list">
                {translations.map((translation) => {
                  const translatedTitle =
                    type === "movie"
                      ? translation.data?.title
                      : translation.data?.name;

                  return (
                    <span
                      className="translation-pill"
                      key={`${translation.iso_639_1}-${translation.iso_3166_1}`}
                      title={translatedTitle}
                    >
                      {translation.english_name ||
                        translation.name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Production */}
          {!detailsLoading && productionCompanies.length > 0 && (
            <div className="production-section">
              <span className="production-label">
                Production
              </span>

              <div className="production-list">
                {productionCompanies.map((company) => (
                  <div
                    className="production-company"
                    key={company.id}
                  >
                    {company.logo_path ? (
                      <img
                        src={`${IMAGE_BASE}${company.logo_path}`}
                        alt={company.name}
                      />
                    ) : (
                      <span>{company.name}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cast */}
          {!castLoading && cast.length > 0 && (
            <div className="cast-section">
              <span className="production-label">
                Cast
              </span>

              <div className="cast-grid">
                {cast.map((person) => (
                  <div
                    className="cast-card"
                    key={person.id}
                  >
                    <div className="cast-photo">
                      {person.profile_path ? (
                        <img
                          src={`${IMAGE_BASE}${person.profile_path}`}
                          alt={person.name}
                          loading="lazy"
                        />
                      ) : (
                        <div className="cast-photo-fallback">
                          <span>
                            {person.name?.charAt(0) || "?"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="cast-copy">
                      <strong>{person.name}</strong>

                      {person.character && (
                        <span>{person.character}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [type, setType] = useState("movie");
  const [items, setItems] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [query, setQuery] = useState("");
  const [searchMode, setSearchMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [spinOpen, setSpinOpen] = useState(false);

  // Open the details modal for a title picked by the spin reel,
  // keeping the movie/tv type in sync with the picked item.
  function openSpinPick(item, contentType) {
    setSpinOpen(false);

    if (item && contentType) {
      setType(contentType);
      setSelected(item);
    }
  }

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("frame-theme") || "auto";
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () =>
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  // Save theme preference
  useEffect(() => {
    localStorage.setItem("frame-theme", theme);
  }, [theme]);

  // Lock page scrolling while modal is open
  useEffect(() => {
    if (selected || spinOpen) {
      document.body.classList.add("modal-open");
    } else {
      document.body.classList.remove("modal-open");
    }

    return () => {
      document.body.classList.remove("modal-open");
    };
  }, [selected, spinOpen]);

  // Watch system theme changes when using Auto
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
        onClick={() => {
          setTheme((current) => {
            if (current === "dark") return "light";
            if (current === "light") return "auto";
            return "dark";
          });
        }}
        aria-label={`Theme: ${theme}. Click to change.`}
        title={`Theme: ${theme}`}
      >
        {theme === "dark" && <Moon size={18} />}

        {theme === "light" && <Sun size={18} />}

        {theme === "auto" && (
          <span className="auto-icon">A</span>
        )}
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
                <span><Star size={14} fill="currentColor" /> {featured.vote_average?.toFixed(1)}</span>
              </div>
              <p>{featured.overview || "Discover something worth watching tonight."}</p>
              <button className="primary-button" onClick={() => setSelected(featured)}>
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