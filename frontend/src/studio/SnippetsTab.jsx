import { useEffect, useState } from 'react'
import { createSnippet, deleteSnippet, listSnippets, updateSnippet } from '../api'

const BLANK = { id: '', title: '', domain: 'mortgage', tags: '', content: '' }

export default function SnippetsTab() {
  const [snippets, setSnippets] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(BLANK)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    const d = await listSnippets()
    setSnippets(d.snippets)
  }

  function selectSnippet(s) {
    setIsNew(false)
    setSelectedId(s.id)
    setStatus(null)
    setForm({ ...s, tags: (s.tags || []).join(', ') })
  }

  function startNew() {
    setIsNew(true)
    setSelectedId(null)
    setStatus(null)
    setForm(BLANK)
  }

  function setField(key, val) {
    setForm(f => ({ ...f, [key]: val }))
  }

  async function handleSave() {
    const data = {
      id: form.id.trim(),
      title: form.title.trim(),
      domain: form.domain.trim() || 'general',
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      content: form.content,
    }
    if (!data.id) { setStatus({ ok: false, msg: 'ID is required' }); return }
    setSaving(true)
    setStatus(null)
    try {
      if (isNew) {
        await createSnippet(data)
      } else {
        await updateSnippet(selectedId, data)
      }
      await load()
      setSelectedId(data.id)
      setIsNew(false)
      setStatus({ ok: true, msg: 'Saved' })
    } catch (e) {
      setStatus({ ok: false, msg: e.message })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm(`Delete snippet "${id}"?`)) return
    try {
      await deleteSnippet(id)
      await load()
      if (selectedId === id) { setSelectedId(null); setForm(BLANK) }
      setStatus({ ok: true, msg: 'Deleted' })
    } catch (e) {
      setStatus({ ok: false, msg: e.message })
    }
  }

  const showForm = isNew || selectedId != null

  return (
    <div className="studio-split">
      {/* List */}
      <div className="studio-list">
        <div className="studio-list-header">
          <span className="studio-list-title">Snippets</span>
          <button className="btn-new" onClick={startNew}>+ New</button>
        </div>
        {snippets.map(s => (
          <div
            key={s.id}
            className={`studio-list-item${selectedId === s.id ? ' selected' : ''}`}
            onClick={() => selectSnippet(s)}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="studio-item-name">{s.title || s.id}</div>
              <div className="studio-item-meta">{s.domain}</div>
              {s.tags?.length > 0 && (
                <div className="tags">
                  {s.tags.map(t => <span key={t} className="tag">{t}</span>)}
                </div>
              )}
            </div>
            <button
              className="btn-danger"
              onClick={e => { e.stopPropagation(); handleDelete(s.id) }}
              title="Delete"
            >✕</button>
          </div>
        ))}
      </div>

      {/* Editor */}
      <div className="studio-editor">
        {showForm ? (
          <>
            <h3 className="studio-editor-title">{isNew ? 'New Snippet' : `Edit: ${selectedId}`}</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-field">
                <label>ID</label>
                <input
                  value={form.id}
                  onChange={e => setField('id', e.target.value)}
                  placeholder="pre_approval"
                  disabled={!isNew}
                />
              </div>
              <div className="form-field">
                <label>Domain</label>
                <input
                  value={form.domain}
                  onChange={e => setField('domain', e.target.value)}
                  placeholder="mortgage"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Title</label>
              <input
                value={form.title}
                onChange={e => setField('title', e.target.value)}
                placeholder="Pre-Approval Process"
              />
            </div>

            <div className="form-field">
              <label>Tags (comma-separated)</label>
              <input
                value={form.tags}
                onChange={e => setField('tags', e.target.value)}
                placeholder="pre-approval, qualifying"
              />
            </div>

            <div className="form-field" style={{ flex: 1 }}>
              <label>Content</label>
              <textarea
                className="mono lg"
                value={form.content}
                onChange={e => setField('content', e.target.value)}
                spellCheck={false}
              />
            </div>

            <div className="studio-btn-row">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button className="btn-secondary" onClick={() => { setSelectedId(null); setIsNew(false) }}>
                Cancel
              </button>
              {status && (
                <span className={`status-msg ${status.ok ? 'ok' : 'err'}`}>{status.msg}</span>
              )}
            </div>
          </>
        ) : (
          <div className="studio-placeholder">
            <span>Select a snippet to edit, or click <strong>+ New</strong></span>
          </div>
        )}
      </div>
    </div>
  )
}
