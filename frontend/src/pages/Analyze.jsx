import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

function Analyze() {
  const [imageName, setImageName] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/analyze', { imageName, userId: 'demo-user' })
      navigate(`/results?jobId=${res.data.jobId}`)
    } catch (err) {
      alert('Analysis failed: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const suggestions = ['nginx:alpine', 'node:18-alpine', 'ubuntu:22.04', 'postgres:15-alpine']

  return (
    <div style={{ maxWidth: '600px', margin: '4rem auto' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>🚀 Scan Your Image</h1>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '2.5rem' }}>
          Visualize Docker layers and get instant optimization tips.
        </p>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
              DOCKER REPOSITORY / TAG
            </label>
            <input
              type="text"
              value={imageName}
              onChange={(e) => setImageName(e.target.value)}
              placeholder="e.g. node:18-alpine"
              required
              style={{ padding: '1rem' }}
            />
          </div>
          
          <button type="submit" disabled={loading} style={{ padding: '1rem', fontSize: '1rem', marginTop: '1rem' }}>
            {loading ? 'Initializing Engine...' : 'Launch Deep Analysis'}
          </button>
        </form>

        <div style={{ marginTop: '2rem', pt: '1rem', borderTop: '1px solid var(--border-glass)' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.8rem' }}>QUICK SCAN:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {suggestions.map(s => (
              <span 
                key={s} 
                onClick={() => setImageName(s)}
                style={{ 
                  fontSize: '0.75rem', 
                  padding: '4px 10px', 
                  background: 'rgba(255,255,255,0.05)', 
                  borderRadius: '100px', 
                  cursor: 'pointer',
                  border: '1px solid var(--border-glass)'
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analyze