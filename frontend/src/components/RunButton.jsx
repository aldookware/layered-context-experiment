export default function RunButton({ onClick, disabled, loading }) {
  return (
    <button className="btn btn-primary" onClick={onClick} disabled={disabled || loading}>
      {loading ? <span className="spinner" /> : <span>▶</span>}
      {loading ? 'Running…' : 'Run'}
    </button>
  )
}
