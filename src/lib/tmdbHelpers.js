// Shared helpers for TMDB title objects (movie vs tv shapes).

function getTitle(item, type) {
  return type === "movie" ? item.title : item.name;
}

function getDate(item, type) {
  return type === "movie" ? item.release_date : item.first_air_date;
}

function formatYear(date) {
  return date ? date.slice(0, 4) : "—";
}

export { getTitle, getDate, formatYear };
