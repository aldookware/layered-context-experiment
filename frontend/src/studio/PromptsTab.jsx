import { useEffect, useState } from 'react'
import { getPrompt, listPrompts, savePrompt } from '../api'

const PROMPT_LABELS = {
  layer0_system_prompt:    'Layer 0 — System Prompt',
  layer0_integration_guide: 'Layer 0 — Integration Guide',
  mortgage_mode_prompt:    'Mortgage Mode — Prompt',
  combined_mode_prompt:    'Combined Mode — Prompt',
}

export default function PromptsTab() {
  const [prompts, setPrompts] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [content, setContent] = useState('')
  const [original, setOriginal] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)  // { ok: bool, msg: string }

  useEffect(() => {
    listPrompts().then(d => {
      setPrompts(d.prompts)
      if (d.prompts.length > 0) selectPrompt(d.prompts[0].id)
    })
  }, [])

  async function selectPrompt(id) {
    setSelectedId(id)
    setStatus(null)
    const data = await getPrompt(id)
    setContent(data.content)
    setOriginal(data.content)
  }

  async function handleSave() {
    if (!selectedId) return
    setSaving(true)
    setStatus(null)
    try {
      await savePrompt(selectedId, content)
      setOriginal(content)
      setStatus({ ok: true, msg: 'Saved' })
    } catch (e) {
      setStatus({ ok: false, msg: e.message })
    } finally {
      setSaving(false)
    }
  }

  const isDirty = content !== original

  return (
    <div className="studio-split">
      {/* List */}
      <div className="studio-list">
        <div className="studio-list-header">
          <span className="studio-list-title">Prompt Files</span>
        </div>
        {prompts.map(p => (
          <div
            key={p.id}
            className={`studio-list-item${selectedId === p.id ? ' selected' : ''}`}
            onClick={() => selectPrompt(p.id)}
          >
            <div>
              <div className="studio-item-name">
                {PROMPT_LABELS[p.id] || p.id}
              </div>
              <div className="studio-item-meta">{p.length} chars</div>
            </div>
          </div>
        ))}
      </div>

      {/* Editor */}
      <div className="studio-editor">
        {selectedId ? (
          <>
            <h3 className="studio-editor-title">
              {PROMPT_LABELS[selectedId] || selectedId}
              {isDirty && <span style={{ color: 'var(--accent)', marginLeft: 8, fontSize: 12 }}>● unsaved</span>}
            </h3>
            <div className="form-field" style={{ flex: 1 }}>
              <textarea
                className="mono lg"
                value={content}
                onChange={e => setContent(e.target.value)}
                spellCheck={false}
              />
            </div>
            <div className="studio-btn-row">
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving || !isDirty}
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
              {status && (
                <span className={`status-msg ${status.ok ? 'ok' : 'err'}`}>
                  {status.msg}
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="studio-placeholder">Select a prompt file to edit</div>
        )}
      </div>
    </div>
  )
}
