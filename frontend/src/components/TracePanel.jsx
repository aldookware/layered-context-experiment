import { useState } from 'react'

export default function TracePanel({ result }) {
  const [open, setOpen] = useState(false)

  if (!result) return null

  return (
    <div className="card">
      <button className="trace-toggle" onClick={() => setOpen((v) => !v)}>
        <span>{open ? '▾' : '▸'}</span>
        <span>Assembled Prompt Trace</span>
      </button>
      {open && <pre className="assembled-prompt">{result.assembled_prompt}</pre>}
    </div>
  )
}
