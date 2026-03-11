export default function CompareResultsPanel({ results }) {
  if (!results || results.length === 0) return null

  return (
    <div className="compare-section">
      <div className="section-label">Compare Results — All 3 Modes</div>
      <div className="compare-grid">
        {results.map((result) => (
          <div key={result.mode} className="compare-card">
            <div>
              <span className={`mode-badge ${result.mode}`}>
                {result.mode.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="tags">
              {result.layers_used.map((layer) => (
                <span key={layer} className="tag">
                  {layer}
                </span>
              ))}
            </div>
            <div className="compare-card-response">{result.response}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
