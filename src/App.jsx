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
} from "lucide-react";

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

async function tmdbFetch(path, params = {}) {
  if (!API_KEY || API_KEY === "[insert key]") {
    throw new Error("TMDB API key is missing. Add it to your .env file.");
  }

  const query = new URLSearchParams({ language: "en-US", ...params });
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

function getDate(item, type) {
  return type === "movie" ? item.release_date : item.first_air_date;
}

function formatYear(date) {
  return date ? date.slice(0, 4) : "—";
}

function MediaCard({ item, type, onOpen }) {
  const title = getTitle(item, type);

  return (
    <button className="media-card" onClick={() => onOpen(item)} aria-label={`Open ${title}`}>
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
  if (!item) return null;

  const title = getTitle(item, type);
  const date = getDate(item, type);
  const description = item.overview || "No overview is available for this title.";

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <div
          className="modal-art"
          style={
            item.backdrop_path
              ? { backgroundImage: `url(${BACKDROP_BASE}${item.backdrop_path})` }
              : undefined
          }
        >
          <div className="modal-art-shade" />
          <div className="modal-title">
            <span className="eyebrow">{type === "movie" ? "Movie" : "TV Series"}</span>
            <h2>{title}</h2>
          </div>
        </div>

        <div className="modal-body">
          <div className="detail-meta">
            <span>{formatYear(date)}</span>
            <span>•</span>
            <span>
              <Star size={14} fill="currentColor" /> {item.vote_average?.toFixed(1) || "NR"}
            </span>
          </div>
          <p>{description}</p>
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

  const endpoint = type === "movie" ? "/movie/popular" : "/tv/popular";
  const heading = type === "movie" ? "Popular movies" : "Popular TV shows";

  async function loadContent() {
    setLoading(true);
    setError("");

    try {
      const data = await tmdbFetch(endpoint, { page: 1 });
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
    () => items.filter((item) => item.poster_path || item.backdrop_path),
    [items]
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Frame home">
          <span className="brand-mark"><Sparkles size={17} /></span>
          <span>frame</span>
        </a>

        <nav className="type-switcher" aria-label="Content type">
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
            placeholder={`Search ${type === "movie" ? "movies" : "TV shows"}...`}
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
            <span className="eyebrow">{searchMode ? "Search results" : "Discover"}</span>
            <h2>{searchMode ? `Results for “${query}”` : heading}</h2>
          </div>
          {!searchMode && (
            <button className="text-button" onClick={loadContent}>
              Refresh <ChevronRight size={16} />
            </button>
          )}
        </div>

        {error ? (
          <div className="error-card">
            <div>
              <strong>Connect to TMDB</strong>
              <p>{error}</p>
              <p className="error-hint">
                Add <code>VITE_TMDB_API_KEY=[insert key]</code> to your <code>.env</code> file, then restart the dev server.
              </p>
            </div>
          </div>
        ) : loading ? (
          <div className="media-grid">
            {Array.from({ length: 8 }).map((_, index) => (
              <div className="skeleton-card" key={index}>
                <div className="skeleton-poster" />
                <div className="skeleton-line wide" />
                <div className="skeleton-line" />
              </div>
            ))}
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
          <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
        </footer>
      </main>

      <DetailsModal item={selected} type={type} onClose={() => setSelected(null)} />
    </div>
  );
}
