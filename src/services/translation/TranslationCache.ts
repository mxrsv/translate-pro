import type { TranslateInput, TranslateResult } from './types'

const CACHE_PREFIX = 'translate-pro-cache:'
const MAX_CACHE_ITEMS = 200

type CacheIndex = {
  keys: string[]
}

const INDEX_KEY = `${CACHE_PREFIX}index`

function hashText(value: string) {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index)
    hash |= 0
  }
  return Math.abs(hash).toString(36)
}

function createCacheKey(input: TranslateInput, sourceLang: string) {
  return `${CACHE_PREFIX}${sourceLang}:${input.targetLang}:${hashText(input.text)}`
}

function hasChromeStorage() {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local)
}

export class TranslationCache {
  async get(input: TranslateInput, sourceLang: string): Promise<TranslateResult | null> {
    if (!hasChromeStorage()) {
      return null
    }

    const key = createCacheKey(input, sourceLang)
    const result = await chrome.storage.local.get(key)
    return (result[key] as TranslateResult | undefined) ?? null
  }

  async set(input: TranslateInput, result: TranslateResult): Promise<void> {
    if (!hasChromeStorage()) {
      return
    }

    const key = createCacheKey(input, result.sourceLang)
    const indexResult = await chrome.storage.local.get(INDEX_KEY)
    const index = ((indexResult[INDEX_KEY] as CacheIndex | undefined) ?? { keys: [] }).keys
    const keys = [key, ...index.filter((item) => item !== key)].slice(0, MAX_CACHE_ITEMS)
    const removedKeys = index.filter((item) => !keys.includes(item))

    await chrome.storage.local.set({
      [key]: result,
      [INDEX_KEY]: { keys },
    })

    if (removedKeys.length > 0) {
      await chrome.storage.local.remove(removedKeys)
    }
  }
}

