import "@testing-library/jest-dom"
import { vi } from "vitest"

const mockStorage: Record<string, any> = {}

global.chrome = {
  storage: {
    local: {
      get: vi.fn((key) => {
        if (typeof key === "string") {
          return Promise.resolve({ [key]: mockStorage[key] })
        }
        const result: Record<string, any> = {}
        for (const k of Object.keys(mockStorage)) {
          result[k] = mockStorage[k]
        }
        return Promise.resolve(result)
      }),
      set: vi.fn((data) => {
        Object.assign(mockStorage, data)
        return Promise.resolve()
      }),
      remove: vi.fn((keys) => {
        const keyArray = Array.isArray(keys) ? keys : [keys]
        keyArray.forEach(k => delete mockStorage[k])
        return Promise.resolve()
      })
    }
  },
  runtime: {
    sendMessage: vi.fn(() => Promise.resolve({ success: true }))
  }
} as any
