// Shared helpers for the Frame app tests.
import { expect } from '@playwright/test';

//
// The /browse route is protected, so tests sign in as a guest. Tests run
// entirely against live data: the app fetches from the real TMDB API with the
// key from .env (VITE_TMDB_API_KEY) and these helpers read the same key to
// mirror those requests. No route interception, no fixtures.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const TMDB_API_BASE = 'https://api.themoviedb.org/3';

// Guest login that lands on /#/browse.
export async function guestLogin(page) {
  await page.goto('/#/login');
  await page.getByRole('button', { name: 'Continue as guest' }).click();
}

// Sign in as a guest, then wait until the popular-movies grid has loaded so
// subsequent assertions are not racing the initial fetch.
export async function browseWithLiveGuest(page) {
  await guestLogin(page);
  await expectUrlSoon(page, /#\//);
  await page
    .locator('.media-grid .media-card')
    .first()
    .waitFor({ state: 'visible' });
}

async function expectUrlSoon(page, pattern) {
  await page.waitForURL(pattern);
}

// Read the TMDB token from .env so the test suite queries the exact same
// endpoints the app uses. Returns null when the file has no usable key, in
// which case tests like "trending movies are live" skip politely.
export function getTmdbToken() {
  try {
    // GitHub Actions / CI environment variables
    const envKey = process.env.VITE_TMDB_API_KEY?.trim();

    if (envKey && envKey !== '[insert key]') {
      return envKey;
    }

    // Local development fallback
    const env = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
    const match = env.match(/^VITE_TMDB_API_KEY=(.*)$/m);
    const key = match ? match[1].trim() : '';

    return key && key !== '[insert key]' ? key : null;
  } catch {
    return null;
  }
}

// Direct TMDB fetch used to derive expectations from live API data before
// they are asserted against the UI. Throws like the app's own tmdbFetch.
export async function liveTmdbFetch(path, params = {}) {
  const token = getTmdbToken();
  if (!token) {
    throw new Error('No VITE_TMDB_API_KEY found in .env for live TMDB calls.');
  }

  const query = new URLSearchParams({ language: 'en-US', ...params });
  const response = await fetch(`${TMDB_API_BASE}${path}?${query}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status}).`);
  }

  return response.json();
}

// First page of the popular endpoint, as the browse grid will show it.
// Used to make assertions data-driven instead of hardcoded.
export async function getLivePopular(type = 'movie') {
  const data = await liveTmdbFetch(`/${type}/popular`, { page: 1 });
  return (data.results || []).filter(
    (item) => item.poster_path || item.backdrop_path,
  );
}
