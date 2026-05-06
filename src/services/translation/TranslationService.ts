import { ChromeBuiltInTranslatorProvider } from './ChromeBuiltInTranslatorProvider'
import { LanguageDetectorService } from './LanguageDetectorService'
import { TranslationCache } from './TranslationCache'
import type { TranslateInput, TranslateResult, TranslationProvider } from './types'
import { TranslationError } from './types'

export class TranslationService {
  private readonly providers: TranslationProvider[]
  private readonly detector = new LanguageDetectorService()
  private readonly cache = new TranslationCache()

  constructor(providers: TranslationProvider[] = [new ChromeBuiltInTranslatorProvider()]) {
    this.providers = providers
  }

  async translate(input: TranslateInput): Promise<TranslateResult> {
    const text = input.text.trim()

    if (!text) {
      throw new TranslationError('No text selected for translation.', 'translation-failed')
    }

    const sourceLang = input.sourceLang === 'auto' || !input.sourceLang ? await this.resolveSourceLanguage(text) : input.sourceLang
    const normalizedInput = {
      ...input,
      text,
      sourceLang,
    }

    const cached = await this.cache.get(normalizedInput, sourceLang)
    if (cached) {
      return {
        ...cached,
        cached: true,
      }
    }

    for (const provider of this.providers) {
      if (await provider.isAvailable(normalizedInput)) {
        const result = await provider.translate(normalizedInput)
        await this.cache.set(normalizedInput, result)
        return result
      }
    }

    throw new TranslationError(
      'No translation provider is available. Try Chrome 138+ on desktop or add a cloud fallback provider later.',
      'unsupported',
    )
  }

  private async resolveSourceLanguage(text: string) {
    try {
      return await this.detector.detect(text)
    } catch {
      return 'en'
    }
  }
}

