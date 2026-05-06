import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { getSettings, type TranslateSettings } from '../shared/settings'
import './popup.css'

function getProviderStatus() {
  if ('Translator' in globalThis) {
    return {
      label: 'Chrome Built-in Translator API available',
      tone: 'ok' as const,
    }
  }

  return {
    label: 'Chrome Built-in Translator API unavailable',
    tone: 'warn' as const,
  }
}

function Popup() {
  const [settings, setSettings] = useState<TranslateSettings | null>(null)
  const providerStatus = getProviderStatus()

  useEffect(() => {
    void getSettings().then(setSettings)
  }, [])

  return (
    <main className="popup">
      <header className="popup__header">
        <div>
          <h1>Translate Pro</h1>
          <p>Dịch nhanh text được bôi đen trên trang.</p>
        </div>
      </header>

      <section className="popup__section">
        <span className={`status status--${providerStatus.tone}`} />
        <div>
          <strong>Provider</strong>
          <p>{providerStatus.label}</p>
        </div>
      </section>

      <section className="popup__grid">
        <div>
          <span>Nguồn</span>
          <strong>{settings?.sourceLanguage ?? 'auto'}</strong>
        </div>
        <div>
          <span>Đích</span>
          <strong>{settings?.targetLanguage ?? 'vi'}</strong>
        </div>
      </section>

      <button className="popup__button" type="button" onClick={() => chrome.runtime.openOptionsPage()}>
        Mở cài đặt
      </button>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>,
)

