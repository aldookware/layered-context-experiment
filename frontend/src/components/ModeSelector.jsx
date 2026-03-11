const MODES = [
  {
    value: 'layer0_only',
    name: 'Layer 0 Only',
    desc: 'Base system prompt + integration guide',
  },
  {
    value: 'mortgage_only',
    name: 'Mortgage Only',
    desc: 'Mortgage specialist snippet only',
  },
  {
    value: 'combined',
    name: 'Combined',
    desc: 'Layer 0 base + mortgage specialist snippet',
  },
]

export default function ModeSelector({ value, onChange, disabled }) {
  return (
    <div>
      <div className="section-label">Context Mode</div>
      <div className="mode-options">
        {MODES.map((mode) => (
          <label
            key={mode.value}
            className={[
              'mode-option',
              value === mode.value ? 'selected' : '',
              disabled ? 'disabled' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <input
              type="radio"
              name="mode"
              value={mode.value}
              checked={value === mode.value}
              onChange={() => onChange(mode.value)}
              disabled={disabled}
            />
            <div>
              <div className="mode-option-name">{mode.name}</div>
              <div className="mode-option-desc">{mode.desc}</div>
            </div>
          </label>
        ))}
      </div>
    </div>
  )
}
