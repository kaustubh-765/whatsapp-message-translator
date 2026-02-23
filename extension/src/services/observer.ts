import { SELECTORS, parseMessageElement, ParsedMessage } from "../services/selectors"

export type MessageCallback = (message: ParsedMessage) => void

interface ObserverState {
  isObserving: boolean
  observer: MutationObserver | null
  callbacks: Set<MessageCallback>
  processedMessages: Set<string>
}

const state: ObserverState = {
  isObserving: false,
  observer: null,
  callbacks: new Set(),
  processedMessages: new Set()
}

function processMutations(mutations: MutationRecord[]): void {
  for (const mutation of mutations) {
    if (mutation.type !== "childList") continue
    
    for (const node of Array.from(mutation.addedNodes)) {
      if (!(node instanceof HTMLElement)) continue
      
      const messageElements = node.matches(SELECTORS.messageBubble) 
        ? [node] 
        : Array.from(node.querySelectorAll(SELECTORS.messageBubble))
      
      for (const element of messageElements) {
        const message = parseMessageElement(element as HTMLElement)
        if (message && !state.processedMessages.has(message.id)) {
          state.processedMessages.add(message.id)
          state.callbacks.forEach(cb => cb(message))
        }
      }
    }
  }
}

function findMessagesContainer(): HTMLElement | null {
  const containers = document.querySelectorAll(SELECTORS.messageContainer)
  for (const container of containers) {
    if ((container as HTMLElement).offsetParent !== null) {
      return container as HTMLElement
    }
  }
  return null
}

export function startObserver(callback: MessageCallback): () => void {
  state.callbacks.add(callback)
  
  if (!state.isObserving) {
    const container = findMessagesContainer()
    
    if (container) {
      state.observer = new MutationObserver(processMutations)
      state.observer.observe(container, {
        childList: true,
        subtree: true
      })
      state.isObserving = true
      
      const existingBubbles = container.querySelectorAll(SELECTORS.messageBubble)
      existingBubbles.forEach((element) => {
        const message = parseMessageElement(element as HTMLElement)
        if (message && !state.processedMessages.has(message.id)) {
          state.processedMessages.add(message.id)
          state.callbacks.forEach(cb => cb(message))
        }
      })
    }
  }
  
  return () => {
    state.callbacks.delete(callback)
    
    if (state.callbacks.size === 0 && state.observer) {
      state.observer.disconnect()
      state.observer = null
      state.isObserving = false
    }
  }
}

export function stopObserver(): void {
  if (state.observer) {
    state.observer.disconnect()
    state.observer = null
  }
  state.isObserving = false
  state.callbacks.clear()
  state.processedMessages.clear()
}

export function resetProcessed(): void {
  state.processedMessages.clear()
}

export function isObserving(): boolean {
  return state.isObserving
}
