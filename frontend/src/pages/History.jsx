import { useEffect, useState } from 'react'
import api from '../api'
import { Link } from 'react-router-dom'

function History() {
  const [history, setHistory] = useState([])

  useEffect(() => {
    api.get('/history?userId=demo-user').then(res => setHistory(res.data))
  }, [])

  return (
    <div className="card">
      <h2>📜 Analysis History</h2>
      {history.length === 0 ? (
        <p>No previous analyses.</p>
      ) : (
        <ul>
          {history.map(item => (
            <li key={item.id}>
              <strong>{item.image_name}</strong> – {(item.total_size / 1024 / 1024).toFixed(2)} MB –{' '}
              {new Date(item.created_at).toLocaleString()}
              <br />
              <small>Suggestions: {JSON.parse(item.suggestions_json).length}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default History