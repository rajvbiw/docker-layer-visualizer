import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Analyze from './pages/Analyze'
import Results from './pages/Results'
import History from './pages/History'

function App() {
  return (
    <BrowserRouter>
      <div className="container">
        <nav>
          <div style={{ marginRight: 'auto', fontWeight: '800', fontSize: '1.2rem', color: 'var(--accent-cyan)' }}>
            🐳 LayerViz
          </div>
          <NavLink to="/" end>Analyze</NavLink>
          <NavLink to="/results">Latest Result</NavLink>
          <NavLink to="/history">History</NavLink>
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<Analyze />} />
            <Route path="/results" element={<Results />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App