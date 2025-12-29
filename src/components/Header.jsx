import { Link } from 'react-router-dom'

function Header() {
  return (
    <header className="text-center py-12 px-6 relative z-10 animate-fadeInDown">
      <Link to="/" className="inline-block">
        <h1 className="font-display text-4xl md:text-6xl font-normal tracking-[0.25em] mb-2"
          style={{ color: 'var(--gold-brilliant)', textShadow: '0 0 60px rgba(232, 200, 114, 0.3)' }}
        >
          Crossover
        </h1>
        <span className="font-display text-5xl md:text-7xl font-bold tracking-[0.12em] block"
          style={{ color: 'var(--gold-brilliant)', textShadow: '0 0 60px rgba(232, 200, 114, 0.3)' }}
        >
          Event
        </span>
      </Link>

      <p className="font-serif text-lg md:text-xl italic font-light mt-4"
        style={{ color: 'var(--silver-muted)', letterSpacing: '0.08em' }}
      >
        Where Stories Intersect
      </p>

      {/* Decorative divider */}
      <div className="divider-noir mt-6">
        <span style={{ color: 'var(--gold-muted)' }}>&#10022;</span>
      </div>
    </header>
  )
}

export default Header
