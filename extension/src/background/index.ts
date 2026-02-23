const API_BASE = "http://localhost:3000"

const messageBuffer: Map<string, string[]> = new Map()

function getContextBuffer(chatId: string): string[] {
  if (!messageBuffer.has(chatId)) {
    messageBuffer.set(chatId, [])
  }
  return messageBuffer.get(chatId)!
}

function addToBuffer(chatId: string, message: string): void {
  const buffer = getContextBuffer(chatId)
  buffer.push(message)
  if (buffer.length > 5) {
    buffer.shift()
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const { action, data } = request

  switch (action) {
    case "translate": {
      const { text, targetLang, chatId } = data
      const context = chatId ? getContextBuffer(chatId) : []
      
      fetch(`${API_BASE}/api/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, targetLang, context })
      })
        .then(res => res.json())
        .then(result => {
          if (result.success && chatId) {
            addToBuffer(chatId, text)
          }
          sendResponse(result)
        })
        .catch(error => {
          sendResponse({ success: false, error: "Translation failed" })
        })
      return true
    }
    
    case "cacheTranslation": {
      const { key, translation } = data
      chrome.storage.local.set({ [`trans_${key}`]: translation })
        .then(() => sendResponse({ success: true }))
      return true
    }
    
    case "getCachedTranslation": {
      const { key } = data
      chrome.storage.local.get(`trans_${key}`)
        .then(result => sendResponse({ translation: result[`trans_${key}`] || null }))
      return true
    }
    
    case "addToContext": {
      const { chatId, message } = data
      addToBuffer(chatId, message)
      sendResponse({ success: true })
      return false
    }
    
    default:
      sendResponse({ success: false, error: "Unknown action" })
      return false
  }
})

export {}
