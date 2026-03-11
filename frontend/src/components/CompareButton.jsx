export default function CompareButton({ onClick, disabled, loading }) {
  return (
    <button
      className="btn btn-secondary"
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <span className="spinner" style={{ borderTopColor: 'currentColor' }} />
      ) : (
        <span>⟷</span>
      )}
      {loading ? 'Comparing…' : 'Compare All Modes'}
    </button>
  )
}
