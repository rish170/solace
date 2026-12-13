import { useEffect, useState } from 'react'
import { CheckCircle2, KeyRound, Loader2, ShieldAlert, X } from 'lucide-react'
import { api } from '../api'
import type { HealthInfo } from '../types'

interface Props {
  open: boolean
  health: HealthInfo | null
  onClose: () => void
  onUpdated: () => void
}

export function SettingsModal({ open, health, onClose, onUpdated }: Props) {
  const [apiKey, setApiKey] = useState('')
  const [baseUrl, setBaseUrl] = useState(health?.llm_base_url || 'https://openrouter.ai/api/v1')
  const [model, setModel] = useState(health?.llm_model || 'openai/gpt-4o')
  const [authMode, setAuthMode] = useState('bearer')
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; status_code: number; detail: string } | null>(null)

  useEffect(() => {
    if (health) {
      setBaseUrl(health.llm_base_url)
      setModel(health.llm_model)
    }
  }, [health, open])

  if (!open) return null

  async function handleTest(persist: boolean) {
    setTesting(true)
    setResult(null)
    try {
      const res = await api.testLlm({
        api_key: apiKey.trim() || undefined,
        base_url: baseUrl.trim(),
        model: model.trim(),
        auth_mode: authMode,
        persist_runtime: persist,
      })
      setResult(res)
      if (persist && res.ok) {
        onUpdated()
      }
    } catch (err) {
      setResult({ ok: false, status_code: 0, detail: String(err) })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
    >
      <div className="card-elevated" style={{ width: '100%', maxWidth: 560, padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <KeyRound size={20} color="var(--brand)" />
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>AI Engine Settings</h2>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close settings">
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Solace uses a live AI model when connected, with a <strong>built-in local backup</strong> so student support
          always keeps working even if an API key is missing or offline.
        </p>

        <div
          style={{
            background: 'var(--surface-muted)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: 12,
            marginBottom: 16,
            fontSize: 12.5,
          }}
        >
          <div>
            <strong>API Key:</strong>{' '}
            <code className="mono">
              {health?.llm_key_masked === 'not-configured' || !health?.llm_key_masked
                ? 'Not set (using local backup)'
                : health.llm_key_masked}
            </code>
          </div>
          <div style={{ marginTop: 4 }}>
            <strong>Active Model:</strong> <code className="mono">{health?.llm_model}</code> ({health?.llm_base_url})
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
              API Provider URL
            </label>
            <input className="input" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                AI Model
              </label>
              <input className="input" value={model} onChange={(e) => setModel(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                Auth Mode
              </label>
              <select className="select" value={authMode} onChange={(e) => setAuthMode(e.target.value)}>
                <option value="auto">Auto</option>
                <option value="bearer">Bearer</option>
                <option value="jwt">Zhipu JWT</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
              API Key (optional)
            </label>
            <input
              className="input"
              type="password"
              placeholder="Paste a new API key to test or save for this session..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
        </div>

        {result && (
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 10,
              fontSize: 12.5,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 9,
              background: result.ok ? 'var(--emerald-soft)' : 'var(--rose-soft)',
              border: `1px solid ${result.ok ? '#a7f3d0' : '#fecdd3'}`,
              color: result.ok ? '#065f46' : '#9f1239',
            }}
          >
            {result.ok ? <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} /> : <ShieldAlert size={17} style={{ flexShrink: 0, marginTop: 1 }} />}
            <div>
              <div style={{ fontWeight: 700 }}>
                {result.ok ? 'Connected successfully' : `Could not connect (Status ${result.status_code || 'Error'})`}
              </div>
              <div style={{ marginTop: 2, wordBreak: 'break-word' }}>{result.detail}</div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
          <button className="btn btn-secondary" disabled={testing} onClick={() => handleTest(false)}>
            {testing ? <Loader2 size={15} className="spin" /> : null}
            Test Connection
          </button>
          <button className="btn btn-primary" disabled={testing} onClick={() => handleTest(true)}>
            Save & Apply
          </button>
        </div>
      </div>
    </div>
  )
}
