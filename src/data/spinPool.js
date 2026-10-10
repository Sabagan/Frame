// Pools of movies and TV shows the "Surprise me" spin can pull from.
// Each entry is a TMDB endpoint plus optionally a genre to filter on.

export const SPIN_POOL = [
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

export const SPIN_DURATION = 3800;
