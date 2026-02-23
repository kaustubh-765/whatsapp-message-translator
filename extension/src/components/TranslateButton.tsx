import { useState } from "react"

interface TranslateButtonProps {
  onTranslate: () => Promise<{ success: boolean; error?: string }>
}

export function TranslateButton({ onTranslate }: TranslateButtonProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const handleClick = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await onTranslate()
      if (!result.success) {
        setError(result.error || "Translation failed")
      }
    } catch {
      setError("Network error")
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <button 
      className="btn" 
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? (
        <>
          <span className="loading">⟳</span>
          Translating...
        </>
      ) : (
        "🌐 Translate"
      )}
      {error && <span style={{ marginLeft: 4, color: "#ff6b6b" }}>{error}</span>}
    </button>
  )
}
