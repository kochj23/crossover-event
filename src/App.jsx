import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ComparisonView from './pages/ComparisonView'
import Header from './components/Header'
import Footer from './components/Footer'

function App() {
  return (
    <div className="min-h-screen flex flex-col relative z-[1]">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/comparison/:comparisonId" element={<ComparisonView />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
