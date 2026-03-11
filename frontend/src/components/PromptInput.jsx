export default function PromptInput({ value, onChange, disabled }) {
  return (
    <div>
      <div className="section-label">Prompt</div>
      <textarea
        className="prompt-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Enter your question or prompt here…"
        rows={5}
      />
    </div>
  )
}
