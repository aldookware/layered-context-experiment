import { useEffect, useState } from 'react'
import { compareAll, listSkills, listSnippets, previewPrompt, runMode } from '../api'

const MODES = [
  { id: 'layer0_only',   label: 'Layer 0 Only' },
  { id: 'mortgage_only', label: 'Mortgage Only' },
  { id: 'combined',      label: 'Combined' },
]

export default function PlaygroundTab() {
  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState('layer0_only')
  const [skills, setSkills] = useState([])
  const [snippets, setSnippets] = useState([])
  const [skillId, setSkillId] = useState('')
  const [snippetIds, setSnippetIds] = useState([])

  const [loading, setLoading] = useState(false)
  const [compareLoading, setCompareLoading] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)

  const [result, setResult] = useState(null)
  const [compareResults, setCompareResults] = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    listSkills().then(d => setSkills(d.skills))
    listSnippets().then(d => setSnippets(d.snippets))
  }, [])

  const busy = loading || compareLoading || previewLoading
  const canSubmit = prompt.trim().length > 0

  function toggleSnippet(id) {
    setSnippetIds(ids => ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])
  }

  async function handleRun() {
    if (!canSubmit) return
    setLoading(true); setError(null); setResult(null); setCompareResults(null); setPreview(null)
    try {
      const data = await runMode(mode, prompt.trim(), skillId || null, snippetIds)
      setResult(data)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  async function handleCompare() {
    if (!canSubmit) return
    setCompareLoading(true); setError(null); setResult(null); setCompareResults(null); setPreview(null)
    try {
      const data = await compareAll(prompt.trim(), skillId || null, snippetIds)
      setCompareResults(data.results)
    } catch (e) { setError(e.message) }
    finally { setCompareLoading(false) }
  }

  async function handlePreview() {
    if (!canSubmit) return
    setPreviewLoading(true); setError(null); setPreview(null); setResult(null); setCompareResults(null)
    try {
      const data = await previewPrompt(mode, prompt.trim(), skillId || null, snippetIds)
      setPreview(data)
    } catch (e) { setError(e.message) }
    finally { setPreviewLoading(false) }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1rem', minHeight: 540 }}>
      {/* ── Left: controls ─────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

        {/* Prompt */}
        <div className="form-field">
          <label>Prompt</label>
          <textarea
            style={{ minHeight: 120 }}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            disabled={busy}
            placeholder="What is PMI and when can I remove it?"
          />
        </div>

        {/* Mode */}
        <div className="form-field">
          <label>Mode</label>
          <select value={mode} onChange={e => setMode(e.target.value)} disabled={busy}>
            {MODES.map(m => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>

        {/* Skill */}
        <div className="form-field">
          <label>Skill (optional)</label>
          <select value={skillId} onChange={e => setSkillId(e.target.value)} disabled={busy}>
            <option value="">— None —</option>
            {skills.map(s => (
              <option key={s.id} value={s.id}>{s.name || s.id}</option>
            ))}
          </select>
        </div>

        {/* Snippets */}
        <div className="form-field">
          <label>Snippets (optional)</label>
          <div className="snippet-checklist">
            {snippets.map(s => (
              <label key={s.id} className="snippet-check-row">
                <input
                  type="checkbox"
                  checked={snippetIds.includes(s.id)}
                  onChange={() => toggleSnippet(s.id)}
                  disabled={busy}
                />
                {s.title || s.id}
                <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>({s.domain})</span>
              </label>
            ))}
            {snippets.length === 0 && (
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>No snippets found</span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="studio-btn-row">
          <button
            className="btn btn-primary"
            onClick={handleRun}
            disabled={busy || !canSubmit}
          >
            {loading ? 'Running…' : 'Run'}
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleCompare}
            disabled={busy || !canSubmit}
          >
            {compareLoading ? 'Comparing…' : 'Compare All'}
          </button>
        </div>
        <button
          className="btn-secondary"
          onClick={handlePreview}
          disabled={busy || !canSubmit}
          style={{ alignSelf: 'flex-start' }}
        >
          {previewLoading ? 'Building…' : '🔍 Preview Prompt'}
        </button>
      </div>

      {/* ── Right: output ──────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflow: 'hidden' }}>
        {error && <div className="error-box">{error}</div>}

        {/* Single run result */}
        {result && !compareResults && (
          <>
            <ResponseBlock result={result} />
            <TraceBlock result={result} />
          </>
        )}

        {/* Preview */}
        {preview && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 600 }}>
              ASSEMBLED PROMPT PREVIEW — {preview.mode}
              {preview.skill_used && ` · skill:${preview.skill_used}`}
              {preview.snippets_used?.length > 0 && ` · snippets:${preview.snippets_used.join(', ')}`}
            </div>
            <pre className="preview-output">{preview.assembled_prompt}</pre>
          </div>
        )}

        {/* Compare all 3 modes */}
        {compareResults && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {compareResults.map(r => (
              <div key={r.mode} style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
                <div style={{ color: 'var(--accent)', fontWeight: 600, fontSize: 13, marginBottom: 6 }}>
                  {r.mode}
                  {r.snippets_used?.length > 0 && (
                    <span style={{ color: 'var(--text-muted)', fontWeight: 400, marginLeft: 8 }}>
                      snippets: {r.snippets_used.join(', ')}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 6,
                    color: 'var(--text)',
                    fontSize: 13,
                    lineHeight: 1.6,
                    padding: '10px 14px',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    maxHeight: 240,
                    overflowY: 'auto',
                  }}
                >
                  {r.response}
                </div>
              </div>
            ))}
          </div>
        )}

        {!result && !preview && !compareResults && !error && (
          <div className="studio-placeholder" style={{ height: '100%' }}>
            Enter a prompt and click Run, Compare All, or Preview Prompt
          </div>
        )}
      </div>
    </div>
  )
}

function ResponseBlock({ result }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ color: 'var(--accent)', fontSize: 12, fontWeight: 600 }}>
        RESPONSE — {result.mode}
      </div>
      <div
        style={{
          background: 'var(--bg)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 6,
          color: 'var(--text)',
          fontSize: 13,
          lineHeight: 1.6,
          maxHeight: 360,
          overflowY: 'auto',
          padding: '10px 14px',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {result.response}
      </div>
    </div>
  )
}

function TraceBlock({ result }) {
  const [open, setOpen] = useState(false)
  if (!result) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <button
        className="btn-secondary"
        onClick={() => setOpen(o => !o)}
        style={{ alignSelf: 'flex-start', fontSize: 12 }}
      >
        {open ? '▼' : '▶'} Trace — layers used: {result.layers_used?.join(', ')}
      </button>
      {open && <pre className="preview-output">{result.assembled_prompt}</pre>}
    </div>
  )
}
