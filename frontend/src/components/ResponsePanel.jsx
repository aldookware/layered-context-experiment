export default function ResponsePanel({ result, loading }) {
  if (!result && !loading) {
    return (
      <div className="empty-state">
        <div className="icon">◎</div>
        <p>Submit a prompt to see Claude's response here.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="empty-state">
        <span className="spinner" style={{ width: 20, height: 20 }} />
        <p>Waiting for Claude…</p>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="response-meta">
        <span className={`mode-badge ${result.mode}`}>
          {result.mode.replace(/_/g, ' ')}
        </span>
        <div className="tags">
          {result.layers_used.map((layer) => (
            <span key={layer} className="tag">
              {layer}
            </span>
          ))}
        </div>
      </div>
      <div className="response-text">{result.response}</div>
    </div>
  )
}
