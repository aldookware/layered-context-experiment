const BASE_URL = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.detail || `Request failed with status ${res.status}`)
  }
  return data
}

// ── Experiment ────────────────────────────────────────────────────────────────

export function runMode(mode, prompt, skillId = null, snippetIds = []) {
  return request('/run', {
    method: 'POST',
    body: JSON.stringify({ mode, prompt, skill_id: skillId, snippet_ids: snippetIds }),
  })
}

export function compareAll(prompt, skillId = null, snippetIds = []) {
  return request('/compare', {
    method: 'POST',
    body: JSON.stringify({ prompt, skill_id: skillId, snippet_ids: snippetIds }),
  })
}

export function previewPrompt(mode, prompt, skillId = null, snippetIds = []) {
  return request('/preview-prompt', {
    method: 'POST',
    body: JSON.stringify({ mode, prompt, skill_id: skillId, snippet_ids: snippetIds }),
  })
}

// ── Legacy context editor (sidebar) ──────────────────────────────────────────

export function fetchContextFile(name) {
  return request(`/context/${name}`)
}

export function saveContextFile(name, content) {
  return request(`/context/${name}`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  })
}

// ── Prompts ───────────────────────────────────────────────────────────────────

export function listPrompts() {
  return request('/prompts')
}

export function getPrompt(id) {
  return request(`/prompts/${id}`)
}

export function savePrompt(id, content) {
  return request(`/prompts/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  })
}

// ── Snippets ──────────────────────────────────────────────────────────────────

export function listSnippets() {
  return request('/snippets')
}

export function createSnippet(data) {
  return request('/snippets', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateSnippet(id, data) {
  return request(`/snippets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteSnippet(id) {
  return request(`/snippets/${id}`, { method: 'DELETE' })
}

// ── Skills ────────────────────────────────────────────────────────────────────

export function listSkills() {
  return request('/skills')
}

export function createSkill(data) {
  return request('/skills', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateSkill(id, data) {
  return request(`/skills/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteSkill(id) {
  return request(`/skills/${id}`, { method: 'DELETE' })
}

