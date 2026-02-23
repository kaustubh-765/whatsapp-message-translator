import { describe, it, expect } from "vitest"
import { SELECTORS, parseMessageElement, createMessageHash } from "./selectors"

describe("Selectors", () => {
  describe("SELECTORS", () => {
    it("should have all required selector constants", () => {
      expect(SELECTORS.messageContainer).toBeDefined()
      expect(SELECTORS.messageBubble).toBeDefined()
      expect(SELECTORS.messageText).toBeDefined()
      expect(SELECTORS.chatContainer).toBeDefined()
      expect(SELECTORS.inputField).toBeDefined()
      expect(SELECTORS.sendButton).toBeDefined()
    })
    
    it("should use stable attribute selectors", () => {
      expect(SELECTORS.messageBubble).toContain("data-pre-plain-text")
      expect(SELECTORS.messageContainer).toContain("data-testid")
    })
  })
  
  describe("createMessageHash", () => {
    it("should create consistent hash for same input", () => {
      const hash1 = createMessageHash("Hello world")
      const hash2 = createMessageHash("Hello world")
      expect(hash1).toBe(hash2)
    })
    
    it("should create different hash for different input", () => {
      const hash1 = createMessageHash("Hello")
      const hash2 = createMessageHash("World")
      expect(hash1).not.toBe(hash2)
    })
  })
  
  describe("parseMessageElement", () => {
    it("should return null for invalid element", () => {
      const div = document.createElement("div")
      const result = parseMessageElement(div)
      expect(result).toBeNull()
    })
    
    it("should parse valid message element", () => {
      const container = document.createElement("div")
      container.setAttribute("data-pre-plain-text", "[10:30] John: ")
      
      const textSpan = document.createElement("span")
      textSpan.setAttribute("dir", "ltr")
      textSpan.textContent = "Hello world"
      container.appendChild(textSpan)
      
      const result = parseMessageElement(container)
      expect(result).not.toBeNull()
      expect(result?.text).toBe("Hello world")
    })
  })
})
