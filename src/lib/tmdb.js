const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280";

// API key comes from .env (VITE_TMDB_API_KEY) and is read at module load.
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

export { tmdbFetch, IMAGE_BASE, BACKDROP_BASE, API_KEY };
