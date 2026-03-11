import { useEffect, useState } from 'react'
import { fetchContextFile, saveContextFile } from '../api'

const LAYER0_FILES = [
  { key: 'layer0_system_prompt', label: 'System Prompt' },
  { key: 'layer0_integration_guide', label: 'Integration Guide' },
]

function FileEditor({ fileKey, label }) {
  const [content, setContent] = useState('')
  const [original, setOriginal] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null) // 'saved' | 'error'

  useEffect(() => {
    fetchContextFile(fileKey)
      .then((data) => {
        setContent(data.content)
        setOriginal(data.content)
      })
      .catch(() => setContent('Failed to load file.'))
      .finally(() => setLoading(false))
  }, [fileKey])

  async function handleSave() {
    setSaving(true)
    setStatus(null)
    try {
      await saveContextFile(fileKey, content)
      setOriginal(content)
      setStatus('saved')
    } catch {
      setStatus('error')
    } finally {
      setSaving(false)
    }
  }

  const isDirty = content !== original

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
          {label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {status === 'saved' && <span style={{ fontSize: 11, color: '#4ade80' }}>Saved</span>}
          {status === 'error' && <span style={{ fontSize: 11, color: 'var(--error)' }}>Error saving</span>}
          <button
            className="btn btn-primary"
            style={{ padding: '3px 10px', fontSize: 11 }}
            onClick={handleSave}
            disabled={saving || loading || !isDirty}
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
      <textarea
        className="prompt-textarea"
        value={loading ? 'Loading…' : content}
        onChange={(e) => { setContent(e.target.value); setStatus(null) }}
        disabled={loading || saving}
        style={{ minHeight: 140, fontSize: 12, fontFamily: 'var(--font-mono)', lineHeight: 1.55 }}
      />
    </div>
  )
}

export default function ContextEditor() {
  const [open, setOpen] = useState(false)

  return (
    <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 16 }}>
      <button className="trace-toggle" onClick={() => setOpen((v) => !v)}>
        <span>{open ? '▾' : '▸'}</span>
        <span>Edit Layer 0 Context</span>
      </button>

      {open && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 14 }}>
          {LAYER0_FILES.map(({ key, label }) => (
            <FileEditor key={key} fileKey={key} label={label} />
          ))}
        </div>
      )}
    </div>
  )
}
