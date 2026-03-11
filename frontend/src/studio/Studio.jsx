import { useState } from 'react'
import PromptsTab from './PromptsTab'
import SnippetsTab from './SnippetsTab'
import SkillsTab from './SkillsTab'
import PlaygroundTab from './PlaygroundTab'

const TABS = [
  { id: 'prompts',    label: 'Prompts' },
  { id: 'snippets',   label: 'Snippets' },
  { id: 'skills',     label: 'Skills' },
  { id: 'playground', label: 'Playground' },
]

export default function Studio() {
  const [tab, setTab] = useState('prompts')

  return (
    <div className="studio">
      <div className="studio-tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`studio-tab${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'prompts'    && <PromptsTab />}
      {tab === 'snippets'   && <SnippetsTab />}
      {tab === 'skills'     && <SkillsTab />}
      {tab === 'playground' && <PlaygroundTab />}
    </div>
  )
}
