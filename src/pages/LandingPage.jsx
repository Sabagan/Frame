import { Link } from 'react-router-dom'
import { Clapperboard, LayoutGrid, Search, Sparkles, Tv } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const FEATURES = [
  {
    icon: LayoutGrid,
    title: 'Popular right now',
    text: 'See what everyone is watching, with posters, ratings and release years at a glance.',
  },
  {
    icon: Tv,
    title: 'Movies and TV in one place',
    text: 'Switch between movies and shows with a single toggle, so nothing gets missed.',
  },
  {
    icon: Search,
    title: 'Find anything fast',
    text: 'Search by title and jump straight to the details you care about.',
  },
  {
    icon: Sparkles,
    title: 'Details without leaving the page',
    text: 'Open a title in a window, read more, and keep your place in the list.',
  },
]

// FRM-25 View landing page, FRM-26 Landing page call to action.
export default function LandingPage() {
  const { user, loading } = useAuth()
  const signedIn = !loading && Boolean(user)

  return (
    <div className="fa-page">
      <header className="fa-landing__nav">
        <Link to="/" className="fa-brand" aria-label="Frame home">
          <Clapperboard size={22} aria-hidden="true" />
          <span>Frame</span>
        </Link>
        <nav className="fa-landing__actions" aria-label="Account">
          {signedIn ? (
            <Link to="/browse" className="fa-btn fa-btn--primary fa-btn--inline">
              Open Frame
            </Link>
          ) : (
            <>
              <Link to="/login" className="fa-btn fa-btn--ghost fa-btn--inline">
                Log in
              </Link>
              <Link to="/register" className="fa-btn fa-btn--primary fa-btn--inline">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="fa-hero" aria-labelledby="hero-title">
          <p className="fa-eyebrow">Movies &amp; TV, beautifully organised</p>
          <h1 id="hero-title" className="fa-hero__title">
            Find your next favourite movie or show.
          </h1>
          <p className="fa-hero__text">
            Frame helps you discover what is popular, search for any title, and read the
            details, all in one clean place.
          </p>
          <div className="fa-hero__cta">
            {signedIn ? (
              <Link to="/browse" className="fa-btn fa-btn--primary fa-btn--inline">
                Start browsing
              </Link>
            ) : (
              <>
                <Link to="/register" className="fa-btn fa-btn--primary fa-btn--inline">
                  Sign up free
                </Link>
                <Link to="/login" className="fa-btn fa-btn--secondary fa-btn--inline">
                  Log in
                </Link>
              </>
            )}
          </div>
        </section>

        <section className="fa-features" aria-label="What Frame offers">
          <ul className="fa-features__grid">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="fa-feature">
                <span className="fa-feature__icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h2 className="fa-feature__title">{title}</h2>
                <p className="fa-feature__text">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="fa-landing__footer">
        <p>
          Movie and TV data provided by TMDB. This product uses the TMDB API but is not
          endorsed or certified by TMDB.
        </p>
      </footer>
    </div>
  )
}
