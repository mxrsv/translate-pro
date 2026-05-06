export type TranslateSettings = {
  sourceLanguage: string
  targetLanguage: string
}

export const defaultSettings: TranslateSettings = {
  sourceLanguage: 'auto',
  targetLanguage: 'vi',
}

const SETTINGS_KEY = 'translate-pro-settings'

function hasChromeStorage() {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.sync)
}

export async function getSettings(): Promise<TranslateSettings> {
  if (!hasChromeStorage()) {
    return defaultSettings
  }

  const result = await chrome.storage.sync.get(SETTINGS_KEY)
  return {
    ...defaultSettings,
    ...(result[SETTINGS_KEY] as Partial<TranslateSettings> | undefined),
  }
}

export async function saveSettings(settings: TranslateSettings): Promise<void> {
  if (!hasChromeStorage()) {
    return
  }

  await chrome.storage.sync.set({
    [SETTINGS_KEY]: settings,
  })
}

