import { useEffect, useState } from "react";
import { Dices, Film, Play, Shuffle, Star, Tv, X } from "lucide-react";
import { SPIN_POOL, SPIN_DURATION } from "../data/spinPool";
import { tmdbFetch, IMAGE_BASE } from "../lib/tmdb";
import { getDate, formatYear, getTitle } from "../lib/tmdbHelpers";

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

export default SpinModal;
