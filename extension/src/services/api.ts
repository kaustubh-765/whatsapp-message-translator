import { getCachedTranslation, cacheTranslation } from "./storage"

const API_BASE = process.env.PLASMO_PUBLIC_API_URL || "http://localhost:3000"

export interface TranslationRequest {
  text: string
  targetLang: string
  sourceLang?: string
  context?: string[]
}

export interface TranslationResponse {
  success: boolean
  translation?: string
  sourceLang?: string
  error?: string
}

export async function translateText(
  text: string,
  targetLang: string,
  context: string[] = []
): Promise<TranslationResponse> {
  const cached = await getCachedTranslation(text)
  if (cached) {
    return { success: true, translation: cached }
  }
  
  try {
    const response = await fetch(`${API_BASE}/api/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        targetLang,
        context
      })
    })
    
    const result = await response.json()
    
    if (result.success && result.translation) {
      await cacheTranslation(text, result.translation)
    }
    
    return result
  } catch (error) {
    return { success: false, error: "Network error" }
  }
}

export async function detectLanguage(text: string): Promise<string | null> {
  try {
    const response = await fetch(`${API_BASE}/api/detect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    })
    
    const result = await response.json()
    return result.language || null
  } catch {
    return null
  }
}

export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/health`)
    return response.ok
  } catch {
    return false
  }
}
