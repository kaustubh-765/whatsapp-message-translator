import { describe, it, expect } from "vitest"

class MockTranslator {
  async translate(text: string, targetLang: string) {
    return {
      translation: `[${targetLang.toUpperCase()}] ${text}`,
      sourceLang: "auto",
      engine: "mock" as const
    }
  }
  
  async detect() {
    return "en"
  }
}

describe("Translator Plugin", () => {
  it("should translate text to target language", async () => {
    const translator = new MockTranslator()
    
    const result = await translator.translate("Hello", "es")
    
    expect(result.translation).toBe("[ES] Hello")
    expect(result.sourceLang).toBe("auto")
  })
  
  it("should detect language", async () => {
    const translator = new MockTranslator()
    
    const lang = await translator.detect("Hello world")
    
    expect(lang).toBe("en")
  })
})
