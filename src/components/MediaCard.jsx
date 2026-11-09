import { Film, Play, Star, Tv } from "lucide-react";
import { IMAGE_BASE } from "../lib/tmdb";
import { getDate, formatYear, getTitle } from "../lib/tmdbHelpers";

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

export default MediaCard;
