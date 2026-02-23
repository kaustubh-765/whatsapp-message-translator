import { SELECTORS, parseMessageElement, ParsedMessage, findInputField } from "../services/selectors"
import { startObserver } from "../services/observer"
import { getSettings } from "../services/storage"
import { translateText } from "../services/api"
import "./content.css"

console.log("[WA Translator] Content script loaded")

const overlayMap = new Map<string, HTMLElement>()

function createTranslateButton(
  message: ParsedMessage,
  onTranslate: () => Promise<{ success: boolean; translation?: string }>
): HTMLElement {
  const container = document.createElement("div")
  container.className = "wa-translate-btn-container"
  
  const shadow = container.attachShadow({ mode: "open" })
  
  const styleEl = document.createElement("style")
  styleEl.textContent = `
    .btn {
      background: #00a884;
      color: white;
      border: none;
      padding: 4px 8px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 11px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin-top: 4px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: background 0.2s;
    }
    .btn:hover {
      background: #008f6f;
    }
    .btn:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    .loading {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `
  shadow.appendChild(styleEl)
  
  const button = document.createElement("button")
  button.className = "btn"
  button.textContent = "🌐 Translate"
  shadow.appendChild(button)
  
  button.addEventListener("click", async () => {
    button.disabled = true
    button.innerHTML = '<span class="loading">⟳</span> Translating...'
    
    try {
      const result = await onTranslate()
      if (result.success && result.translation) {
        injectTranslationOverlay(message, result.translation)
        button.textContent = "✓ Translated"
      } else {
        button.textContent = "❌ " + (result.error || "Error")
        setTimeout(() => {
          button.textContent = "🌐 Translate"
          button.disabled = false
        }, 2000)
      }
    } catch (err) {
      console.error("[WA Translator] Error:", err)
      button.textContent = "❌ Error"
      setTimeout(() => {
        button.textContent = "🌐 Translate"
        button.disabled = false
      }, 2000)
    }
  })
  
  return container
}

function injectTranslationOverlay(message: ParsedMessage, translation: string): void {
  const existingOverlay = overlayMap.get(message.id)
  if (existingOverlay) {
    existingOverlay.remove()
  }
  
  const overlayContainer = document.createElement("div")
  overlayContainer.className = "wa-translation-overlay"
  
  const shadow = overlayContainer.attachShadow({ mode: "open" })
  const styleEl = document.createElement("style")
  styleEl.textContent = `
    .overlay {
      background: #f0f0f0;
      border-left: 3px solid #00a884;
      padding: 8px 12px;
      margin-top: 4px;
      border-radius: 4px;
      font-size: 14px;
      color: #333;
      position: relative;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .translation-label {
      font-size: 11px;
      color: #666;
      margin-bottom: 4px;
    }
    .close-btn {
      position: absolute;
      top: 4px;
      right: 8px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 16px;
      color: #999;
    }
    .close-btn:hover {
      color: #333;
    }
  `
  shadow.appendChild(styleEl)
  
  const overlay = document.createElement("div")
  overlay.className = "overlay"
  overlay.innerHTML = `
    <button class="close-btn">×</button>
    <div class="translation-label">Translation:</div>
    <div class="translation-text"></div>
  `
  overlay.querySelector(".translation-text")!.textContent = translation
  shadow.appendChild(overlay)
  
  const closeBtn = overlay.querySelector(".close-btn")
  closeBtn?.addEventListener("click", () => {
    overlayContainer.remove()
    overlayMap.delete(message.id)
  })
  
  message.element.appendChild(overlayContainer)
  overlayMap.set(message.id, overlayContainer)
}

async function injectTranslateButton(message: ParsedMessage): Promise<void> {
  if (message.isOutgoing) return
  
  const existingButton = message.element.querySelector(".wa-translate-btn-container")
  if (existingButton) return
  
  const settings = await getSettings()
  if (!settings.enabled) return
  
  console.log("[WA Translator] Injecting button for message:", message.text.substring(0, 30))
  
  const buttonContainer = createTranslateButton(message, async () => {
    return translateText(message.text, settings.targetLanguage)
  })
  
  message.element.appendChild(buttonContainer)
}

function setupInputInterceptor(): void {
  const inputField = findInputField()
  if (!inputField) {
    console.log("[WA Translator] Input field not found")
    return
  }
  
  if (inputField.hasAttribute("data-translator-setup")) return
  inputField.setAttribute("data-translator-setup", "true")
  console.log("[WA Translator] Input interceptor setup complete")
  
  inputField.addEventListener("keydown", async (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      const settings = await getSettings()
      if (settings.enabled) {
        const input = inputField as HTMLDivElement
        const text = input.textContent?.trim()
        if (text && text.length > 0) {
          e.preventDefault()
          e.stopPropagation()
          
          const result = await translateText(text, settings.targetLanguage)
          if (result.success && result.translation) {
            input.textContent = result.translation
            input.dispatchEvent(new InputEvent("input", { bubbles: true }))
          }
          
          setTimeout(() => {
            const sendBtn = document.querySelector(SELECTORS.sendButton) as HTMLElement
            sendBtn?.click()
          }, 50)
        }
      }
    }
  }, true)
}

function scanExistingMessages(): void {
  console.log("[WA Translator] Scanning for existing messages...")
  const bubbles = document.querySelectorAll(SELECTORS.messageBubble)
  console.log("[WA Translator] Found", bubbles.length, "message bubbles")
  
  bubbles.forEach((element) => {
    const message = parseMessageElement(element as HTMLElement)
    if (message && !message.isOutgoing) {
      injectTranslateButton(message)
    }
  })
}

function init(): void {
  console.log("[WA Translator] Initializing...")
  
  scanExistingMessages()
  
  startObserver(async (message) => {
    await injectTranslateButton(message)
  })
  
  setupInputInterceptor()
  
  const observer = new MutationObserver(() => {
    const inputField = findInputField()
    if (inputField && !inputField.hasAttribute("data-translator-setup")) {
      setupInputInterceptor()
    }
  })
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  })
  
  setInterval(scanExistingMessages, 2000)
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init)
} else {
  init()
}
