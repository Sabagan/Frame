import { useEffect, useState } from "react";
import { Play, Star, X } from "lucide-react";
import { tmdbFetch, BACKDROP_BASE, IMAGE_BASE } from "../lib/tmdb";
import { getDate, formatYear, getTitle } from "../lib/tmdbHelpers";

function DetailsModal({ item, type, onClose }) {
  const [trailer, setTrailer] = useState(null);
  const [trailerLoading, setTrailerLoading] = useState(true);

  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(true);

  const [cast, setCast] = useState([]);
  const [castLoading, setCastLoading] = useState(true);

  const [translations, setTranslations] = useState([]);
  const [translationsLoading, setTranslationsLoading] = useState(true);

  const [watchProviders, setWatchProviders] = useState(null);
  const [providersLoading, setProvidersLoading] = useState(true);

  const REGION = "CA";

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

  // Load streaming providers
  useEffect(() => {
    if (!item) return;

    let cancelled = false;

    async function loadProviders() {
      setProvidersLoading(true);
      setWatchProviders(null);

      try {
        const data = await tmdbFetch(
          `/${type}/${item.id}/watch/providers`
        );

        if (!cancelled) {
          setWatchProviders(data.results?.[REGION] || null);
        }
      } catch (err) {
        if (!cancelled) {
          setWatchProviders(null);
        }
      } finally {
        if (!cancelled) {
          setProvidersLoading(false);
        }
      }
    }

    loadProviders();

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

  const availableProviders = watchProviders
  ? [
      ...new Map(
        ["flatrate", "free", "ads"]
          .flatMap((key) => watchProviders[key] || [])
          .map((provider) => [provider.provider_id, provider])
      ).values(),
    ]
  : [];

  const title = getTitle(item, type);
  const date = getDate(item, type);

  const rottenTomatoesUrl = `https://www.rottentomatoes.com/search?search=${encodeURIComponent(title)}`;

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

          <a
            className="reviews-button"
            href={rottenTomatoesUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Read reviews on Rotten Tomatoes ↗
          </a>

          {/* Where to Watch */}
          <div className="providers-section">
            <span className="production-label">Where to watch</span>

            {providersLoading ? (
              <p className="providers-message">Loading...</p>
            ) : availableProviders.length > 0 ? (
              <div className="providers-list">
                {availableProviders.map((provider) => (
                  <div
                    className="provider-icon"
                    key={provider.provider_id}
                    title={provider.provider_name}
                  >
                    <img
                      src={`${IMAGE_BASE}${provider.logo_path}`}
                      alt={provider.provider_name}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="providers-message">
                No streaming services found.
              </p>
            )}
          </div>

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

export default DetailsModal;
