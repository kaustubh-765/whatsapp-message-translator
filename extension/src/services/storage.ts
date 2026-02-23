const TRANSLATION_PREFIX = "trans_"
const SETTINGS_KEY = "wa_translator_settings"
const USAGE_KEY = "wa_translator_usage"

export interface Settings {
  targetLanguage: string
  sourceLanguage: string
  enabled: boolean
  showOriginal: boolean
  translateOnHover: boolean
}

const DEFAULT_SETTINGS: Settings = {
  targetLanguage: "en",
  sourceLanguage: "auto",
  enabled: true,
  showOriginal: true,
  translateOnHover: true
}

export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get(SETTINGS_KEY)
  return { ...DEFAULT_SETTINGS, ...result[SETTINGS_KEY] }
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  const current = await getSettings()
  await chrome.storage.local.set({ [SETTINGS_KEY]: { ...current, ...settings } })
}

export async function getCachedTranslation(text: string): Promise<string | null> {
  const hash = createHash(text)
  const result = await chrome.storage.local.get(`${TRANSLATION_PREFIX}${hash}`)
  return result[`${TRANSLATION_PREFIX}${hash}`] || null
}

export async function cacheTranslation(text: string, translation: string): Promise<void> {
  const hash = createHash(text)
  await chrome.storage.local.set({ [`${TRANSLATION_PREFIX}${hash}`]: translation })
}

export async function getUsageCount(): Promise<number> {
  const result = await chrome.storage.local.get(USAGE_KEY)
  return result[USAGE_KEY] || 0
}

export async function incrementUsageCount(): Promise<number> {
  const count = await getUsageCount()
  await chrome.storage.local.set({ [USAGE_KEY]: count + 1 })
  return count + 1
}

export async function clearCache(): Promise<void> {
  const all = await chrome.storage.local.get(null)
  const keys = Object.keys(all).filter(k => k.startsWith(TRANSLATION_PREFIX))
  await chrome.storage.local.remove(keys)
}

function createHash(text: string): string {
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}
