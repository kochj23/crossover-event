function FilmStrip({ className = '' }) {
  return (
    <div
      className={`flex gap-[3px] my-5 opacity-60 ${className}`}
    >
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="w-[6px] h-1"
          style={{ backgroundColor: '#8b6f47' }}
        />
      ))}
    </div>
  )
}

export default FilmStrip
