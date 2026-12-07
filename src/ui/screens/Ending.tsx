import { useRef } from 'react'
import type { GameStatus } from '../../engine'
import { CoinShower } from '../components/CoinShower'
import { GrainsIcon } from '../components/Icons'

const COPY: Record<Exclude<GameStatus, 'playing'>, { title: string; line: string }> = {
  cashedOut: { title: 'Cashed out!', line: "Smart trader! Pleasure doin' business with ya." },
  bust: { title: 'Bust!', line: "So close, partner! Your review points are safe — come back tomorrow." },
  perfect: { title: 'Perfect run!', line: "Five for five! You near cleaned out my shelf!" },
}

export function Ending({
  status,
  payout,
  onContinue,
}: {
  status: Exclude<GameStatus, 'playing'>
  payout: number
  onContinue(): void
}) {
  const copy = COPY[status]
  const continueRef = useRef<HTMLButtonElement>(null)
  return (
    <section
      className="ending"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-title"
      onKeyDown={(e) => {
        // Continue is the dialog's only control: keep Tab / Shift+Tab focus on it.
        if (e.key === 'Tab') {
          e.preventDefault()
          continueRef.current?.focus()
        }
      }}
    >
      {status === 'perfect' && <CoinShower count={18} />}
      {status === 'cashedOut' && payout > 0 && <CoinShower count={8} />}
      <h2 id="ending-title" className={`ending-title ending-title-${status}`}>
        {copy.title}
      </h2>
      <img className="host" src="/characters/mr-winks.svg" alt="Mr. Winks" />
      <p className="bubble">{copy.line}</p>
      <div className="ending-amount">
        +{payout} <GrainsIcon size={44} />
        <span className="sr-only">grains</span>
      </div>
      <button ref={continueRef} type="button" className="btn btn-primary" onClick={onContinue} autoFocus>
        Continue
      </button>
    </section>
  )
}
