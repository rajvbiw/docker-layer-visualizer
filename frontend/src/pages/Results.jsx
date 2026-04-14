import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api'
import SuggestionCard from '../components/SuggestionCard'
import Treemap from '../components/Treemap'

function Results() {
  const [searchParams] = useSearchParams()
  const jobId = searchParams.get('jobId')
  const [result, setResult] = useState(null)
  const [status, setStatus] = useState('pending')

  useEffect(() => {
    if (!jobId) return
    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/result/${jobId}`)
        setStatus(res.data.state)
        if (res.data.state === 'completed') {
          setResult(res.data.result)
          clearInterval(interval)
        } else if (res.data.state === 'failed') {
          clearInterval(interval)
        }
      } catch (e) {
        console.error("Polling error", e)
      }
    }, 2000)
    return () => clearInterval(interval)
  }, [jobId])

  if (!jobId) return <div className="card">No job ID provided.</div>
  
  if (status !== 'completed') {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
        <h2>Analyzing image...</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Status: <span style={{ color: 'var(--accent-cyan)' }}>{status}</span></p>
        <div style={{ 
          margin: '2rem auto', 
          width: '200px', 
          height: '4px', 
          background: 'rgba(255,255,255,0.1)', 
          borderRadius: '2px',
          overflow: 'hidden'
        }}>
          <div style={{ 
            width: '60%', 
            height: '100%', 
            background: 'var(--accent-cyan)',
            animation: 'slide 1.5s infinite linear'
          }}></div>
        </div>
        <style>{`
          @keyframes slide {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(200%); }
          }
        `}</style>
      </div>
    )
  }

  if (!result) return null

  return (
    <div style={{ paddingBottom: '4rem' }}>
      {/* Header Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Image</p>
          <h2 style={{ color: 'var(--accent-cyan)', margin: '0.5rem 0' }}>{result.imageName}</h2>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <div>
              <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>{(result.totalSize / 1024 / 1024).toFixed(2)} MB</p>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>TOTAL SIZE</p>
            </div>
            <div style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-glass)' }}>
              <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>{result.layers.length}</p>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>LAYERS</p>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Health Status</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
            <div style={{ 
              width: '12px', 
              height: '12px', 
              borderRadius: '50%', 
              background: result.suggestions.length > 0 ? '#fbbf24' : '#10b981',
              boxShadow: `0 0 10px ${result.suggestions.length > 0 ? '#fbbf24' : '#10b981'}`
            }}></div>
            <h2 style={{ margin: 0 }}>{result.suggestions.length > 0 ? 'Improvements Found' : 'Optimized'}</h2>
          </div>
          <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {result.suggestions.length} potential optimizations detected in your build configuration.
          </p>
        </div>
      </div>

      {/* Visualizations */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>🗂️ Layer Distribution</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>SIZE BREAKDOWN</span>
          </div>
          <div style={{ background: 'rgba(15,23,42,0.3)', borderRadius: '12px', padding: '1rem', display: 'flex', justifyContent: 'center' }}>
            <Treemap layers={result.layers} totalSize={result.totalSize} />
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>💡 Insights</h3>
          {result.suggestions.length === 0 ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>No suggestions – your image follows best practices!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {result.suggestions.map((s, i) => <SuggestionCard key={i} suggestion={s} />)}
            </div>
          )}
        </div>
      </div>

      {/* Table Section */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>📋 Layer Manifesto</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '1rem', fontWeight: 600 }}>#</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Command / Instruction</th>
                <th style={{ padding: '1rem', fontWeight: 600, textAlign: 'right' }}>Size</th>
              </tr>
            </thead>
            <tbody>
              {result.layers.map((layer, idx) => (
                <tr key={idx} style={{ 
                  borderTop: '1px solid var(--border-glass)', 
                  fontSize: '0.85rem',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)', width: '50px' }}>{idx+1}</td>
                  <td style={{ padding: '1rem', fontFamily: 'monospace', color: '#e2e8f0' }}>
                    <div style={{ 
                      maxWidth: '600px', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      whiteSpace: 'nowrap' 
                    }}>
                      {layer.createdBy || '<base layer>'}
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                    {(layer.size/1024).toFixed(1)} KB
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Results