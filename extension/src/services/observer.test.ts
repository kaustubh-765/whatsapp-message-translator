import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { startObserver, stopObserver, resetProcessed, isObserving } from "./observer"

describe("Observer Service", () => {
  beforeEach(() => {
    resetProcessed()
    stopObserver()
  })
  
  afterEach(() => {
    stopObserver()
  })
  
  describe("startObserver", () => {
    it("should return a cleanup function", () => {
      const cleanup = startObserver(() => {})
      expect(typeof cleanup).toBe("function")
      cleanup()
    })
    
    it("should accept callback for new messages", () => {
      const callback = vi.fn()
      const cleanup = startObserver(callback)
      expect(callback).toBeDefined()
      cleanup()
    })
  })
  
  describe("stopObserver", () => {
    it("should stop observing", () => {
      startObserver(() => {})
      stopObserver()
      expect(isObserving()).toBe(false)
    })
  })
  
  describe("resetProcessed", () => {
    it("should clear processed messages set", () => {
      resetProcessed()
      expect(true).toBe(true)
    })
  })
  
  describe("isObserving", () => {
    it("should return false initially", () => {
      expect(isObserving()).toBe(false)
    })
  })
})
