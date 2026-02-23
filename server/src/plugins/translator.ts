import { FastifyPluginAsync, FastifyInstance } from "fastify"
import OpenAI from "openai"

interface TranslationResult {
  translation: string
  sourceLang: string
  engine: "deepl" | "openai" | "mock"
}

interface TranslatorEngine {
  translate(text: string, targetLang: string, context?: string[]): Promise<TranslationResult>
  detect(text: string): Promise<string>
}

interface DeepLTranslation {
  detected_source_language: string
  text: string
}

interface DeepLResponse {
  translations: DeepLTranslation[]
}

class MockTranslator implements TranslatorEngine {
  async translate(text: string, targetLang: string): Promise<TranslationResult> {
    await new Promise(r => setTimeout(r, 10))
    return {
      translation: `[${targetLang.toUpperCase()}] ${text}`,
      sourceLang: "auto",
      engine: "mock"
    }
  }
  
  async detect(): Promise<string> {
    return "en"
  }
}

class DeepLTranslator implements TranslatorEngine {
  private apiKey: string
  private endpoint: string
  
  constructor(apiKey: string) {
    this.apiKey = apiKey
    this.endpoint = apiKey.endsWith(":fx") 
      ? "https://api-free.deepl.com/v2" 
      : "https://api.deepl.com/v2"
  }
  
  async translate(text: string, targetLang: string): Promise<TranslationResult> {
    const response = await fetch(`${this.endpoint}/translate`, {
      method: "POST",
      headers: {
        "Authorization": `DeepL-Auth-Key ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: [text],
        target_lang: targetLang.toUpperCase()
      })
    })
    
    if (!response.ok) {
      throw new Error(`DeepL API error: ${response.status}`)
    }
    
    const data = await response.json() as DeepLResponse
    return {
      translation: data.translations[0].text,
      sourceLang: data.translations[0].detected_source_language,
      engine: "deepl"
    }
  }
  
  async detect(text: string): Promise<string> {
    const response = await fetch(`${this.endpoint}/translate`, {
      method: "POST",
      headers: {
        "Authorization": `DeepL-Auth-Key ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: [text],
        target_lang: "EN"
      })
    })
    
    if (!response.ok) {
      return "en"
    }
    
    const data = await response.json() as DeepLResponse
    return data.translations[0].detected_source_language
  }
}

class OpenAITranslator implements TranslatorEngine {
  private openai: OpenAI
  
  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey })
  }
  
  async translate(text: string, targetLang: string, context: string[] = []): Promise<TranslationResult> {
    const contextPrompt = context.length > 0
      ? `\n\nPrevious messages for context:\n${context.map((m, i) => `${i + 1}. ${m}`).join("\n")}`
      : ""
    
    const response = await this.openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a professional translator. Translate the given text to ${targetLang}. Maintain the tone, style, and meaning. Return only the translation, nothing else.${contextPrompt}`
        },
        {
          role: "user",
          content: text
        }
      ],
      max_tokens: 1000,
      temperature: 0.3
    })
    
    const translation = response.choices[0]?.message?.content || text
    
    return {
      translation,
      sourceLang: "auto",
      engine: "openai"
    }
  }
  
  async detect(text: string): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Identify the language of the text. Return only the ISO 639-1 language code (e.g., 'en', 'es', 'fr')."
        },
        {
          role: "user",
          content: text
        }
      ],
      max_tokens: 10,
      temperature: 0
    })
    
    return response.choices[0]?.message?.content?.trim() || "en"
  }
}

declare module "fastify" {
  interface FastifyInstance {
    translator: TranslatorEngine
  }
}

function createTranslator(): TranslatorEngine {
  const deeplKey = process.env.DEEPL_KEY
  const openaiKey = process.env.OPENAI_KEY
  const useMock = process.env.USE_MOCK === "true" || (!deeplKey && !openaiKey)
  
  if (useMock) {
    return new MockTranslator()
  } else if (deeplKey) {
    return new DeepLTranslator(deeplKey)
  } else if (openaiKey) {
    return new OpenAITranslator(openaiKey)
  }
  
  return new MockTranslator()
}

export const translatorPlugin: FastifyPluginAsync = async (fastify) => {
  const translator = createTranslator()
  
  if (!fastify.hasDecorator("translator")) {
    fastify.decorate("translator", translator)
  }
}

export { TranslatorEngine, MockTranslator, createTranslator }
