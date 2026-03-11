import { useState } from 'react'
import { compareAll, runMode } from './api'
import CompareButton from './components/CompareButton'
import CompareResultsPanel from './components/CompareResultsPanel'
import ContextEditor from './components/ContextEditor'
import ModeSelector from './components/ModeSelector'
import PromptInput from './components/PromptInput'
import ResponsePanel from './components/ResponsePanel'
import RunButton from './components/RunButton'
import TracePanel from './components/TracePanel'
import Studio from './studio/Studio'

export default function App() {
  const [view, setView] = useState('experiment') // 'experiment' | 'studio'

  // ── Experiment state ──────────────────────────────────────────────────────
  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState('layer0_only')
  const [loading, setLoading] = useState(false)
  const [compareLoading, setCompareLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [compareResults, setCompareResults] = useState(null)
  const [error, setError] = useState(null)

  const busy = loading || compareLoading
  const canSubmit = prompt.trim().length > 0

  async function handleRun() {
    if (!canSubmit) return
    setLoading(true)
    setError(null)
    setResult(null)
    setCompareResults(null)
    try {
      const data = await runMode(mode, prompt.trim())
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleCompare() {
    if (!canSubmit) return
    setCompareLoading(true)
    setError(null)
    setResult(null)
    setCompareResults(null)
    try {
      const data = await compareAll(prompt.trim())
      setCompareResults(data.results)
    } catch (err) {
      setError(err.message)
    } finally {
      setCompareLoading(false)
    }
  }

  return (
    <>
      <header className="header">
        <div className="header-top">
          <h1>Layered Context Experiment</h1>
          <nav className="top-nav">
            <button
              className={`top-nav-btn${view === 'experiment' ? ' active' : ''}`}
              onClick={() => setView('experiment')}
            >
              Experiment
            </button>
            <button
              className={`top-nav-btn${view === 'studio' ? ' active' : ''}`}
              onClick={() => setView('studio')}
            >
              Context Studio
            </button>
          </nav>
        </div>
        <span className="subtitle">Claude context injection mode tester</span>
      </header>

      {view === 'studio' ? (
        <Studio />
      ) : (
        <>
          <div className="layout">
            {/* ── Left: input controls ───────────────── */}
            <aside className="input-panel">
              <PromptInput value={prompt} onChange={setPrompt} disabled={busy} />
              <ModeSelector value={mode} onChange={setMode} disabled={busy} />
              <div className="btn-row">
                <RunButton
                  onClick={handleRun}
                  disabled={busy || !canSubmit}
                  loading={loading}
                />
                <CompareButton
                  onClick={handleCompare}
                  disabled={busy || !canSubmit}
                  loading={compareLoading}
                />
              </div>
              {!canSubmit && (
                <p className="hint">Enter a prompt above to enable the buttons.</p>
              )}
              <ContextEditor />
            </aside>

            {/* ── Right: single-run output ───────────── */}
            <main className="output-panel">
              {error && <div className="error-box">{error}</div>}

              {compareResults ? (
                <div className="empty-state">
                  <div className="icon">↓</div>
                  <p>Compare results are displayed below.</p>
                </div>
              ) : (
                <>
                  <ResponsePanel result={result} loading={loading} />
                  <TracePanel result={result} />
                </>
              )}
            </main>
          </div>

          {/* ── Full-width compare results ─────────── */}
          {compareResults && <CompareResultsPanel results={compareResults} />}
        </>
      )}
    </>
  )
}

