function Footer() {
  return (
    <footer className="text-center py-6 px-6 relative z-10">
      <p className="text-sm" style={{ color: 'var(--silver-muted)' }}>
        Powered by{' '}
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:underline"
          style={{ color: 'var(--gold-muted)' }}
        >
          The Movie Database (TMDB)
        </a>
        {' '}API
      </p>
    </footer>
  )
}

export default Footer
