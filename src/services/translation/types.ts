export type TranslateInput = {
  text: string
  sourceLang?: string
  targetLang: string
}

export type TranslateResult = {
  translatedText: string
  provider: string
  sourceLang: string
  targetLang: string
  cached?: boolean
}

export type TranslationProvider = {
  id: string
  isAvailable(input: TranslateInput): Promise<boolean>
  translate(input: TranslateInput): Promise<TranslateResult>
}

export class TranslationError extends Error {
  constructor(
    message: string,
    public readonly reason: 'unsupported' | 'language-detection-failed' | 'translation-failed',
  ) {
    super(message)
    this.name = 'TranslationError'
  }
}

