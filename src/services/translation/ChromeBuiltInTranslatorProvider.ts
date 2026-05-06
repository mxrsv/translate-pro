import type { TranslateInput, TranslateResult, TranslationProvider } from './types'
import { TranslationError } from './types'

export class ChromeBuiltInTranslatorProvider implements TranslationProvider {
  id = 'chrome-built-in'

  async isAvailable(input: TranslateInput): Promise<boolean> {
    if (!globalThis.Translator || !input.sourceLang) {
      return false
    }

    const availability = await globalThis.Translator.availability({
      sourceLanguage: input.sourceLang,
      targetLanguage: input.targetLang,
    })

    return availability === 'available' || availability === 'downloadable' || availability === 'downloading'
  }

  async translate(input: TranslateInput): Promise<TranslateResult> {
    if (!globalThis.Translator) {
      throw new TranslationError('Chrome Built-in Translator API is not available.', 'unsupported')
    }

    if (!input.sourceLang) {
      throw new TranslationError('Source language is required for Chrome translation.', 'translation-failed')
    }

    const availability = await globalThis.Translator.availability({
      sourceLanguage: input.sourceLang,
      targetLanguage: input.targetLang,
    })

    if (availability === 'unavailable') {
      throw new TranslationError(
        `Chrome cannot translate from ${input.sourceLang} to ${input.targetLang} on this browser.`,
        'unsupported',
      )
    }

    const translator = await globalThis.Translator.create({
      sourceLanguage: input.sourceLang,
      targetLanguage: input.targetLang,
    })

    const translatedText = await translator.translate(input.text)

    return {
      translatedText,
      provider: this.id,
      sourceLang: input.sourceLang,
      targetLang: input.targetLang,
    }
  }
}

