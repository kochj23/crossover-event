import { useEffect, useRef } from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ComparisonView from './pages/ComparisonView'
import Header from './components/Header'
import Footer from './components/Footer'

function App() {
  const spotlightRef = useRef(null)

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (spotlightRef.current) {
        const x = (e.clientX / window.innerWidth) * 100
        const y = (e.clientY / window.innerHeight) * 100
        spotlightRef.current.style.background = `radial-gradient(ellipse 800px 600px at ${x}% ${y}%, rgba(255, 248, 220, 0.06) 0%, transparent 70%)`
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <>
      {/* Film Grain Overlay */}
      <div className="film-grain" />

      {/* Light Leak Effect */}
      <div className="light-leak" />

      {/* Interactive Spotlight */}
      <div ref={spotlightRef} className="spotlight" />

      {/* Main App */}
      <div className="min-h-screen flex flex-col relative z-10">
        {/* Top Film Border */}
        <div className="film-border" />

        <Header />

        <main className="flex-1 max-w-[1200px] mx-auto w-full px-6 md:px-10 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/comparison/:comparisonId" element={<ComparisonView />} />
          </Routes>
        </main>

        {/* Bottom Film Border */}
        <div className="film-border" />

        <Footer />
      </div>
    </>
  )
}

export default App
