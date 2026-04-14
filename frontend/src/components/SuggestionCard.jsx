function SuggestionCard({ suggestion }) {
  const isWarning = suggestion.toLowerCase().includes('duplicate') || suggestion.toLowerCase().includes('many layers');
  
  return (
    <div style={{
      padding: '0.8rem 1rem',
      borderRadius: '8px',
      background: isWarning ? 'rgba(251, 191, 36, 0.1)' : 'rgba(34, 211, 238, 0.1)',
      borderLeft: `3px solid ${isWarning ? '#fbbf24' : '#22d3ee'}`,
      fontSize: '0.85rem',
      color: '#cbd5e1',
      display: 'flex',
      gap: '0.8rem',
      alignItems: 'start'
    }}>
      <span style={{ fontSize: '1rem' }}>{isWarning ? '⚠️' : 'ℹ️'}</span>
      <span>{suggestion}</span>
    </div>
  )
}

export default SuggestionCard