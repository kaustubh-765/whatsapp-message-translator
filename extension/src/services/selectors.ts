export const SELECTORS = {
  messageContainer: '[data-testid="conversation-panel-messages"]',
  messageBubble: '[data-pre-plain-text]',
  messageText: 'span[dir="ltr"]',
  chatContainer: '#main',
  inputField: '[data-testid="conversation-compose-box-input"]',
  sendButton: '[data-testid="send-message-btn"]',
  outgoingMessage: '[data-testid="msg-container"][class*="message-out"]',
  incomingMessage: '[data-testid="msg-container"]:not([class*="message-out"])',
  senderName: '[data-testid="msg-meta"] span'
}

export interface ParsedMessage {
  id: string
  text: string
  element: HTMLElement
  isOutgoing: boolean
  sender?: string
  timestamp?: string
}

function generateMessageId(element: HTMLElement): string {
  const text = element.textContent || ""
  const prePlainText = element.closest(SELECTORS.messageBubble)?.getAttribute("data-pre-plain-text") || ""
  return btoa(encodeURIComponent(text + prePlainText)).slice(0, 32)
}

export function findChatContainer(): HTMLElement | null {
  return document.querySelector(SELECTORS.chatContainer)
}

export function findMessageContainer(): HTMLElement | null {
  return document.querySelector(SELECTORS.messageContainer)
}

export function getMessageBubbles(): NodeListOf<HTMLElement> {
  return document.querySelectorAll(SELECTORS.messageBubble)
}

export function parseMessageElement(element: HTMLElement): ParsedMessage | null {
  const bubble = element.closest(SELECTORS.messageBubble) as HTMLElement
  if (!bubble) return null
  
  const textElement = bubble.querySelector(SELECTORS.messageText) as HTMLElement
  if (!textElement) return null
  
  const text = textElement.textContent?.trim() || ""
  if (!text) return null
  
  const container = element.closest('[data-testid="msg-container"]') as HTMLElement
  const isOutgoing = container?.classList.toString().includes("message-out") || false
  
  const prePlainText = bubble.getAttribute("data-pre-plain-text") || ""
  const timestampMatch = prePlainText.match(/\[(\d{1,2}:\d{2})\]/)
  const senderMatch = prePlainText.match(/^([^:]+):/)
  
  return {
    id: generateMessageId(element),
    text,
    element: bubble,
    isOutgoing,
    sender: senderMatch ? senderMatch[1].trim() : undefined,
    timestamp: timestampMatch ? timestampMatch[1] : undefined
  }
}

export function findInputField(): HTMLElement | null {
  return document.querySelector(SELECTORS.inputField)
}

export function findSendButton(): HTMLElement | null {
  return document.querySelector(SELECTORS.sendButton)
}

export function isElementVisible(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

export function createMessageHash(text: string): string {
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}
