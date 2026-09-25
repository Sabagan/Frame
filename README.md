# Frame — Premium TMDB React App

A clean, responsive movie/TV browser inspired by the supplied wireframe.

## Stack

- React + Vite
- Plain CSS
- Lucide React icons
- TMDB API

## Setup

1. Install Node.js.
2. Run:

```bash
npm install
```

3. Copy `.env.example` to `.env`.
4. Replace:

```env
VITE_TMDB_API_KEY=[insert key]
```

with your TMDB API Read Access Token.
5. Start:

```bash
npm run dev
```

The app uses TMDB's popular movie/TV endpoints and TMDB search. It uses the API's Bearer-token authentication.

## Included

- Movies / TV Shows toggle
- TMDB popular movies and TV shows
- Search
- Responsive poster grid
- Featured hero section
- Ratings and release years
- Loading skeletons
- Error state for missing API key
- Title details modal
- Mobile-responsive layout
- TMDB attribution notice

For a production app, keep credentials in environment configuration and review TMDB's current API terms/attribution requirements.
