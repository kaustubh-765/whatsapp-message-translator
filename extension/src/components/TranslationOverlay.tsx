interface TranslationOverlayProps {
  translation: string
  onClose: () => void
}

export function TranslationOverlay({ translation, onClose }: TranslationOverlayProps) {
  return (
    <div className="overlay">
      <button className="close-btn" onClick={onClose}>×</button>
      <div className="translation-label">Translation:</div>
      <div className="translation-text">{translation}</div>
    </div>
  )
}
