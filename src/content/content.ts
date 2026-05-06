import { TranslationService } from '../services/translation/TranslationService'
import { TranslationError } from '../services/translation/types'

const ROOT_ID = 'translate-pro-floating-root'
const BUTTON_ID = 'translate-pro-button'
const PANEL_ID = 'translate-pro-panel'

const translationService = new TranslationService()
let selectedText = ''
let selectionRect: DOMRect | null = null

type TranslateSettings = {
  sourceLanguage: string
  targetLanguage: string
}

const SETTINGS_KEY = 'translate-pro-settings'
const defaultSettings: TranslateSettings = {
  sourceLanguage: 'auto',
  targetLanguage: 'vi',
}

async function getContentSettings(): Promise<TranslateSettings> {
  if (typeof chrome === 'undefined' || !chrome.storage?.sync) {
    return defaultSettings
  }

  const result = await chrome.storage.sync.get(SETTINGS_KEY)
  return {
    ...defaultSettings,
    ...(result[SETTINGS_KEY] as Partial<TranslateSettings> | undefined),
  }
}

function ensureStyles() {
  if (document.getElementById('translate-pro-styles')) {
    return
  }

  const style = document.createElement('style')
  style.id = 'translate-pro-styles'
  style.textContent = `
    #${ROOT_ID} {
      all: initial;
      position: fixed;
      z-index: 2147483647;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    #${BUTTON_ID} {
      all: initial;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 8px;
      border: 1px solid #d0d7de;
      background: #ffffff;
      color: #1f2328;
      box-shadow: 0 8px 24px rgba(31, 35, 40, 0.18);
      cursor: pointer;
      font-family: inherit;
      font-size: 16px;
    }

    #${BUTTON_ID}:hover {
      background: #f6f8fa;
    }

    #${PANEL_ID} {
      all: initial;
      display: block;
      width: min(360px, calc(100vw - 32px));
      max-height: min(360px, calc(100vh - 32px));
      overflow: auto;
      border-radius: 8px;
      border: 1px solid #d0d7de;
      background: #ffffff;
      color: #1f2328;
      box-shadow: 0 16px 48px rgba(31, 35, 40, 0.22);
      font-family: inherit;
    }

    .translate-pro-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border-bottom: 1px solid #d8dee4;
      font: 600 13px/1.3 Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .translate-pro-panel-body {
      padding: 12px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      font: 14px/1.55 Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .translate-pro-close {
      all: initial;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      cursor: pointer;
      color: #57606a;
      font: 16px/1 Inter, ui-sans-serif, system-ui;
    }

    .translate-pro-close:hover {
      background: #f6f8fa;
    }

    .translate-pro-muted {
      color: #57606a;
    }

    .translate-pro-error {
      color: #b42318;
    }
  `
  document.documentElement.append(style)
}

function getRoot() {
  ensureStyles()

  let root = document.getElementById(ROOT_ID)
  if (!root) {
    root = document.createElement('div')
    root.id = ROOT_ID
    document.documentElement.append(root)
  }

  return root
}

function hideFloatingUi() {
  document.getElementById(ROOT_ID)?.replaceChildren()
}

function positionRoot(rect: DOMRect) {
  const root = getRoot()
  const x = Math.min(Math.max(rect.left, 12), window.innerWidth - 56)
  const y = Math.min(Math.max(rect.bottom + 8, 12), window.innerHeight - 56)
  root.style.left = `${x}px`
  root.style.top = `${y}px`
  return root
}

function getSelectionInfo() {
  const selection = window.getSelection()
  const text = selection?.toString().trim() ?? ''

  if (!selection || selection.rangeCount === 0 || text.length < 2) {
    return null
  }

  const range = selection.getRangeAt(0)
  const rect = range.getBoundingClientRect()
  if (rect.width === 0 && rect.height === 0) {
    return null
  }

  return { text, rect }
}

function showTranslateButton(rect: DOMRect) {
  const root = positionRoot(rect)
  const button = document.createElement('button')
  button.id = BUTTON_ID
  button.type = 'button'
  button.title = 'Translate selection'
  button.textContent = '文'
  button.addEventListener('mousedown', (event) => event.preventDefault())
  button.addEventListener('click', () => void translateSelection())
  root.replaceChildren(button)
}

function showPanel(content: string, options?: { error?: boolean; cached?: boolean }) {
  const root = selectionRect ? positionRoot(selectionRect) : getRoot()
  const panel = document.createElement('section')
  panel.id = PANEL_ID
  panel.innerHTML = `
    <div class="translate-pro-panel-header">
      <span>Translate Pro${options?.cached ? ' · cached' : ''}</span>
      <button class="translate-pro-close" type="button" title="Close">×</button>
    </div>
    <div class="translate-pro-panel-body ${options?.error ? 'translate-pro-error' : ''}"></div>
  `
  panel.querySelector('.translate-pro-panel-body')!.textContent = content
  panel.querySelector('.translate-pro-close')!.addEventListener('click', hideFloatingUi)
  root.replaceChildren(panel)
}

async function translateSelection() {
  if (!selectedText) {
    return
  }

  showPanel('Đang dịch...')

  try {
    const settings = await getContentSettings()
    const result = await translationService.translate({
      text: selectedText,
      sourceLang: settings.sourceLanguage,
      targetLang: settings.targetLanguage,
    })

    showPanel(result.translatedText, { cached: result.cached })
  } catch (error) {
    const message =
      error instanceof TranslationError
        ? error.message
        : 'Không dịch được đoạn text này. Vui lòng thử lại hoặc kiểm tra Chrome Built-in Translator API.'
    showPanel(message, { error: true })
  }
}

document.addEventListener('mouseup', () => {
  window.setTimeout(() => {
    const info = getSelectionInfo()
    if (!info) {
      return
    }

    selectedText = info.text
    selectionRect = info.rect
    showTranslateButton(info.rect)
  }, 0)
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    hideFloatingUi()
  }
})

document.addEventListener('mousedown', (event) => {
  const root = document.getElementById(ROOT_ID)
  if (root && event.target instanceof Node && !root.contains(event.target)) {
    hideFloatingUi()
  }
})
