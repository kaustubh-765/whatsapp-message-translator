import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { TranslateButton } from "./TranslateButton"
import { TranslationOverlay } from "./TranslationOverlay"

describe("TranslateButton", () => {
  it("should render translate button", () => {
    const onTranslate = vi.fn().mockResolvedValue({ success: true })
    render(<TranslateButton onTranslate={onTranslate} />)
    
    expect(screen.getByText("🌐 Translate")).toBeInTheDocument()
  })
  
  it("should call onTranslate when clicked", async () => {
    const onTranslate = vi.fn().mockResolvedValue({ success: true, translation: "Hola" })
    render(<TranslateButton onTranslate={onTranslate} />)
    
    fireEvent.click(screen.getByText("🌐 Translate"))
    
    await waitFor(() => {
      expect(onTranslate).toHaveBeenCalled()
    })
  })
  
  it("should show loading state during translation", async () => {
    const onTranslate = vi.fn().mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
    )
    render(<TranslateButton onTranslate={onTranslate} />)
    
    fireEvent.click(screen.getByText("🌐 Translate"))
    
    expect(screen.getByText("Translating...")).toBeInTheDocument()
  })
  
  it("should show error on failed translation", async () => {
    const onTranslate = vi.fn().mockResolvedValue({ success: false, error: "API Error" })
    render(<TranslateButton onTranslate={onTranslate} />)
    
    fireEvent.click(screen.getByText("🌐 Translate"))
    
    await waitFor(() => {
      expect(screen.getByText(/API Error/)).toBeInTheDocument()
    })
  })
})

describe("TranslationOverlay", () => {
  it("should render translation text", () => {
    const onClose = vi.fn()
    render(<TranslationOverlay translation="Hola mundo" onClose={onClose} />)
    
    expect(screen.getByText("Hola mundo")).toBeInTheDocument()
    expect(screen.getByText("Translation:")).toBeInTheDocument()
  })
  
  it("should call onClose when close button clicked", () => {
    const onClose = vi.fn()
    render(<TranslationOverlay translation="Hola" onClose={onClose} />)
    
    fireEvent.click(screen.getByText("×"))
    
    expect(onClose).toHaveBeenCalled()
  })
})
