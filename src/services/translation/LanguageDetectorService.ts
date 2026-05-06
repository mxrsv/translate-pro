import { TranslationError } from './types'

export class LanguageDetectorService {
  async detect(text: string): Promise<string> {
    if (!globalThis.LanguageDetector) {
      throw new TranslationError(
        'Chrome Language Detector API is not available on this browser.',
        'language-detection-failed',
      )
    }

    const availability = await globalThis.LanguageDetector.availability?.()
    if (availability === 'unavailable') {
      throw new TranslationError(
        'Chrome Language Detector API is unavailable on this browser.',
        'language-detection-failed',
      )
    }

    const detector = await globalThis.LanguageDetector.create()
    const results = await detector.detect(text)
    const bestMatch = [...results].sort((a, b) => b.confidence - a.confidence)[0]

    if (!bestMatch?.detectedLanguage) {
      throw new TranslationError('Could not detect the selected text language.', 'language-detection-failed')
    }

    return bestMatch.detectedLanguage
  }
}
