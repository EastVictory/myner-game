export function SpeechBubble({ children }: { children: React.ReactNode }) {
  return (
    <p className="bubble" aria-live="polite">
      {children}
    </p>
  )
}
