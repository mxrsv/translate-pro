import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { supportedLanguages } from '../shared/languages'
import { defaultSettings, getSettings, saveSettings, type TranslateSettings } from '../shared/settings'
import './options.css'

function OptionsPage() {
  const [settings, setSettings] = useState<TranslateSettings>(defaultSettings)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    void getSettings().then(setSettings)
  }, [])

  async function updateSettings(nextSettings: TranslateSettings) {
    setSettings(nextSettings)
    await saveSettings(nextSettings)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1400)
  }

  return (
    <main className="options">
      <header className="options__header">
        <h1>Translate Pro</h1>
        <p>Cài đặt ngôn ngữ cho luồng dịch nhanh trên trang.</p>
      </header>

      <section className="options__panel">
        <label>
          <span>Ngôn ngữ nguồn</span>
          <select
            value={settings.sourceLanguage}
            onChange={(event) =>
              void updateSettings({
                ...settings,
                sourceLanguage: event.target.value,
              })
            }
          >
            {supportedLanguages.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Ngôn ngữ đích</span>
          <select
            value={settings.targetLanguage}
            onChange={(event) =>
              void updateSettings({
                ...settings,
                targetLanguage: event.target.value,
              })
            }
          >
            {supportedLanguages
              .filter((language) => language.code !== 'auto')
              .map((language) => (
                <option key={language.code} value={language.code}>
                  {language.label}
                </option>
              ))}
          </select>
        </label>

        <p className="options__note">
          MVP dùng `Chrome Built-in Translator API` trước. Cloud fallback sẽ đi qua backend proxy ở bước sau.
        </p>

        {saved ? <p className="options__saved">Đã lưu cài đặt.</p> : null}
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OptionsPage />
  </React.StrictMode>,
)

