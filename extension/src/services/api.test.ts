import { describe, it, expect, vi, beforeEach } from "vitest"
import { translateText, detectLanguage, healthCheck } from "./api"

const mockFetch = vi.fn()
global.fetch = mockFetch

describe("API Service", () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })
  
  describe("translateText", () => {
    it("should call translate API with correct parameters", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          translation: "Hola mundo"
        })
      })
      
      const result = await translateText("Hello world", "es", ["context"])
      
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/translate"),
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining("Hello world")
        })
      )
      expect(result.success).toBe(true)
    })
    
    it("should handle network errors", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"))
      
      const result = await translateText("Hello", "es")
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("Network error")
    })
    
    it("should handle API errors", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          success: false,
          error: "Rate limit exceeded"
        })
      })
      
      const result = await translateText("Hello", "es")
      
      expect(result.success).toBe(false)
    })
  })
  
  describe("detectLanguage", () => {
    it("should call detect API", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ language: "es" })
      })
      
      const lang = await detectLanguage("Hola")
      
      expect(lang).toBe("es")
    })
    
    it("should return null on error", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Error"))
      
      const lang = await detectLanguage("Hello")
      
      expect(lang).toBeNull()
    })
  })
  
  describe("healthCheck", () => {
    it("should return true for healthy server", async () => {
      mockFetch.mockResolvedValueOnce({ ok: true })
      
      const result = await healthCheck()
      
      expect(result).toBe(true)
    })
    
    it("should return false for unhealthy server", async () => {
      mockFetch.mockResolvedValueOnce({ ok: false })
      
      const result = await healthCheck()
      
      expect(result).toBe(false)
    })
    
    it("should return false on network error", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Error"))
      
      const result = await healthCheck()
      
      expect(result).toBe(false)
    })
  })
})
