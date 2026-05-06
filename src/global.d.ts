type TranslatorAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable'

type TranslatorCreateOptions = {
  sourceLanguage: string
  targetLanguage: string
  monitor?: (monitor: EventTarget) => void
}

type BuiltInTranslator = {
  translate(text: string): Promise<string>
  translateStreaming?(text: string): AsyncIterable<string>
}

type BuiltInTranslatorConstructor = {
  availability(options: {
    sourceLanguage: string
    targetLanguage: string
  }): Promise<TranslatorAvailability>
  create(options: TranslatorCreateOptions): Promise<BuiltInTranslator>
}

type LanguageDetectorAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable'

type BuiltInLanguageDetector = {
  detect(text: string): Promise<Array<{ detectedLanguage: string; confidence: number }>>
}

type BuiltInLanguageDetectorConstructor = {
  availability?(): Promise<LanguageDetectorAvailability>
  create(): Promise<BuiltInLanguageDetector>
}

declare global {
  var Translator: BuiltInTranslatorConstructor | undefined
  var LanguageDetector: BuiltInLanguageDetectorConstructor | undefined
}

export {}

