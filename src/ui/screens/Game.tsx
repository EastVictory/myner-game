import { useEffect } from 'react'
import { isPotCapped, payout, quote, type Direction } from '../../engine'
import { GrainsIcon } from '../components/Icons'
import { ProductCard } from '../components/ProductCard'
import { SpeechBubble } from '../components/SpeechBubble'
import type { UseGame } from '../useGame'
import { Ending } from './Ending'

const KEYS: Record<string, Direction | 'cashOut'> = {
  ArrowLeft: 'lower',
  l: 'lower',
  L: 'lower',
  ArrowRight: 'higher',
  h: 'higher',
  H: 'higher',
  c: 'cashOut',
  C: 'cashOut',
}

function winksLine(game: UseGame): string {
  if (game.state && !game.revealing && game.state.status === 'playing' && isPotCapped(game.state))
    return "That's the most this old till can pay, partner — cash out!"
  const outcome = game.lastGuess?.outcome
  if (!outcome) return 'Next item off the shelf… will folks rate it higher or lower than yours?'
  if (outcome === 'correct') return game.revealing ? "Well I'll be — right you are!" : 'Feelin\' lucky? Next one…'
  if (outcome === 'tie') return 'Dead even, partner. Pot stays put.'
  return 'Ooh, not that one…'
}

export function Game({ game, onContinue }: { game: UseGame; onContinue(): void }) {
  const { state, revealing, lastGuess } = game

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Leave browser shortcuts (Cmd/Ctrl+C, Alt+←…), held keys and typing in form fields alone.
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      const action = KEYS[e.key]
      if (!action) return
      e.preventDefault()
      if (action === 'cashOut') game.cashOut()
      else game.guess(action)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [game])

  if (!state) return null
  const playing = state.status === 'playing'
  const q = quote(state)

  // While revealing, the left card is the one the member guessed from and the right is the reveal.
  const previous = revealing ? state.history.at(-2) : state.current
  const revealed = revealing ? state.current : undefined

  const guessButton = (d: Direction) => {
    const offer = q[d]
    const label = d === 'higher' ? 'Higher' : 'Lower'
    return (
      <button
        type="button"
        className={`btn btn-guess btn-${d}`}
        disabled={!playing || revealing || offer.potIfCorrect === null}
        onClick={() => game.guess(d)}
      >
        <span>
          <span aria-hidden>{d === 'higher' ? '▲ ' : '▼ '}</span>
          {label}
        </span>
        <small className="payout">
          {offer.potIfCorrect === null ? (
            'no chance'
          ) : (
            <>
              → {offer.potIfCorrect} <GrainsIcon size={18} />
            </>
          )}
        </small>
      </button>
    )
  }

  return (
    <main className="screen game">
      <div className="host-row">
        <img className="host" src="/characters/mr-winks.svg" alt="Mr. Winks" />
        <SpeechBubble>{winksLine(game)}</SpeechBubble>
      </div>

      <div className="table">
        {previous && <ProductCard product={previous.product} rating={previous.rating} label={previous === state.history[0] ? 'Your rating' : 'Last item'} />}
        <span className="vs">vs</span>
        <ProductCard
          product={revealed?.product}
          rating={revealed?.rating}
          label="Next item"
          state={lastGuess?.outcome ?? 'reveal'}
        />
      </div>

      <div className="pot-row">
        <div className="pot" aria-live="polite" data-testid="pot">
          <span className="pot-label">Pot</span>
          <span className="pot-value" key={state.pot}>
            {state.pot}
          </span>
          <GrainsIcon size={26} />
          <span className="sr-only">grains</span>
        </div>
        {revealing && lastGuess?.outcome === 'correct' && (
          <span className="gain" key={state.history.length} aria-hidden>
            +{lastGuess.potAfter - lastGuess.potBefore}
          </span>
        )}
      </div>

      <div className="guess-row">
        {guessButton('lower')}
        {guessButton('higher')}
      </div>

      {/* Like the Mine's "Escape with…": the safe exit sits apart from the risky choices. */}
      <div className="cashout-area">
        <span className="or">or play it safe</span>
        <button type="button" className="btn btn-cashout" disabled={!playing || revealing} onClick={game.cashOut}>
          Cash out with {state.pot} <GrainsIcon size={20} />
        </button>
        <p className="keys">← lower · → higher · C cash out</p>
      </div>

      {!playing && !revealing && <Ending status={state.status as Exclude<typeof state.status, 'playing'>} payout={payout(state)} onContinue={onContinue} />}
    </main>
  )
}
