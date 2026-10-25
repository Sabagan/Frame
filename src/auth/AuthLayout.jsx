import { Link } from 'react-router-dom'
import { Clapperboard } from 'lucide-react'

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="fa-page fa-center">
      <div className="fa-card">
        <Link to="/" className="fa-brand" aria-label="Frame home">
          <Clapperboard size={22} aria-hidden="true" />
          <span>Frame</span>
        </Link>
        <h1 className="fa-card__title">{title}</h1>
        {subtitle && <p className="fa-card__subtitle">{subtitle}</p>}
        {children}
        {footer && <p className="fa-card__footer">{footer}</p>}
      </div>
    </main>
  )
}
