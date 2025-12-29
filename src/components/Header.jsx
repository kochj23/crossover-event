import { Link } from 'react-router-dom'

function Header() {
  return (
    <header
      className="px-14 py-14 relative z-[1] animate-fadeIn"
      style={{
        borderBottom: '2px solid #8b6f47',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
        background: 'linear-gradient(135deg, #1a1410 0%, #2a2218 100%)',
      }}
    >
      <div
        className="h-[3px] w-[120px] mb-4 animate-drawLine"
        style={{
          background: 'linear-gradient(90deg, #d4af37, #f59e0b, #b87333)',
        }}
      />
      <Link to="/">
        <h1
          className="font-display text-5xl md:text-[56px] font-normal tracking-wider leading-tight mb-4 uppercase animate-slideDown"
          style={{
            background: 'linear-gradient(135deg, #d4af37 0%, #f59e0b 50%, #b87333 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Crossover Event
        </h1>
      </Link>
      <p
        className="font-serif text-base italic font-normal animate-slideDown"
        style={{
          color: '#ddd6c4',
          animationDelay: '0.1s',
        }}
      >
        Discover shared cast and crew between your favorite films and television
      </p>
    </header>
  )
}

export default Header
