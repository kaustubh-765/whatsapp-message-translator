import { describe, it, expect, beforeEach } from "vitest"
import { getSettings, saveSettings, getCachedTranslation, cacheTranslation, getUsageCount, incrementUsageCount } from "./storage"

describe("Storage Service", () => {
  beforeEach(() => {
    ;(chrome.storage.local.get as any).mockClear()
    ;(chrome.storage.local.set as any).mockClear()
  })
  
  describe("Settings", () => {
    it("should return default settings when none saved", async () => {
      ;(chrome.storage.local.get as any).mockResolvedValue({})
      
      const settings = await getSettings()
      
      expect(settings.targetLanguage).toBe("en")
      expect(settings.enabled).toBe(true)
      expect(settings.showOriginal).toBe(true)
    })
    
    it("should save and merge settings", async () => {
      await saveSettings({ targetLanguage: "es" })
      
      expect(chrome.storage.local.set).toHaveBeenCalled()
    })
  })
  
  describe("Translation Cache", () => {
    it("should return null for uncached translation", async () => {
      ;(chrome.storage.local.get as any).mockResolvedValue({})
      
      const result = await getCachedTranslation("test text")
      
      expect(result).toBeNull()
    })
    
    it("should cache translation", async () => {
      await cacheTranslation("hello", "hola")
      
      expect(chrome.storage.local.set).toHaveBeenCalled()
    })
  })
  
  describe("Usage Tracking", () => {
    it("should return 0 for initial usage count", async () => {
      ;(chrome.storage.local.get as any).mockResolvedValue({})
      
      const count = await getUsageCount()
      
      expect(count).toBe(0)
    })
    
    it("should increment usage count", async () => {
      ;(chrome.storage.local.get as any).mockResolvedValue({})
      
      const newCount = await incrementUsageCount()
      
      expect(newCount).toBe(1)
    })
  })
})
