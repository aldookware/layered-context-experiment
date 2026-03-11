import { useEffect, useState } from 'react'
import { createSkill, deleteSkill, listSkills, listSnippets, updateSkill } from '../api'

const BLANK = { id: '', name: '', description: '', instructions: '', snippet_ids: [], tool_placeholders: '' }

export default function SkillsTab() {
  const [skills, setSkills] = useState([])
  const [snippets, setSnippets] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(BLANK)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    loadSkills()
    listSnippets().then(d => setSnippets(d.snippets))
  }, [])

  async function loadSkills() {
    const d = await listSkills()
    setSkills(d.skills)
  }

  function selectSkill(s) {
    setIsNew(false)
    setSelectedId(s.id)
    setStatus(null)
    setForm({ ...s, tool_placeholders: (s.tool_placeholders || []).join(', ') })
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

  function toggleSnippet(id) {
    setForm(f => {
      const ids = f.snippet_ids || []
      return {
        ...f,
        snippet_ids: ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id],
      }
    })
  }

  async function handleSave() {
    const data = {
      id: form.id.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      instructions: form.instructions,
      snippet_ids: form.snippet_ids || [],
      tool_placeholders: (form.tool_placeholders || '').split(',').map(t => t.trim()).filter(Boolean),
    }
    if (!data.id) { setStatus({ ok: false, msg: 'ID is required' }); return }
    setSaving(true)
    setStatus(null)
    try {
      if (isNew) {
        await createSkill(data)
      } else {
        await updateSkill(selectedId, data)
      }
      await loadSkills()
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
    if (!confirm(`Delete skill "${id}"?`)) return
    try {
      await deleteSkill(id)
      await loadSkills()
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
          <span className="studio-list-title">Skills</span>
          <button className="btn-new" onClick={startNew}>+ New</button>
        </div>
        {skills.map(s => (
          <div
            key={s.id}
            className={`studio-list-item${selectedId === s.id ? ' selected' : ''}`}
            onClick={() => selectSkill(s)}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="studio-item-name">{s.name || s.id}</div>
              {s.description && (
                <div className="studio-item-meta">{s.description.slice(0, 60)}</div>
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
            <h3 className="studio-editor-title">{isNew ? 'New Skill' : `Edit: ${selectedId}`}</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-field">
                <label>ID</label>
                <input
                  value={form.id}
                  onChange={e => setField('id', e.target.value)}
                  placeholder="mortgage_specialist"
                  disabled={!isNew}
                />
              </div>
              <div className="form-field">
                <label>Name</label>
                <input
                  value={form.name}
                  onChange={e => setField('name', e.target.value)}
                  placeholder="Mortgage Specialist"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Description</label>
              <input
                value={form.description}
                onChange={e => setField('description', e.target.value)}
                placeholder="Short description shown in selector"
              />
            </div>

            <div className="form-field">
              <label>Tool placeholders (comma-separated)</label>
              <input
                value={form.tool_placeholders}
                onChange={e => setField('tool_placeholders', e.target.value)}
                placeholder="loan_calculator, credit_check"
              />
            </div>

            <div className="form-field" style={{ flex: 1 }}>
              <label>Instructions</label>
              <textarea
                className="mono lg"
                value={form.instructions}
                onChange={e => setField('instructions', e.target.value)}
                spellCheck={false}
              />
            </div>

            <div className="form-field">
              <label>Default snippets</label>
              <div className="snippet-checklist">
                {snippets.map(s => (
                  <label key={s.id} className="snippet-check-row">
                    <input
                      type="checkbox"
                      checked={(form.snippet_ids || []).includes(s.id)}
                      onChange={() => toggleSnippet(s.id)}
                    />
                    {s.title || s.id}
                    <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>({s.domain})</span>
                  </label>
                ))}
              </div>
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
            <span>Select a skill to edit, or click <strong>+ New</strong></span>
          </div>
        )}
      </div>
    </div>
  )
}
