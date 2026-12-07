import { useState } from 'react'
import { defaultDraw, forceDraw, quote, simulate, STRATEGIES, type Direction, type GameState, type SimResult } from '../engine'
import { WrenchIcon } from '../ui/components/Icons'
import type { UseGame } from '../ui/useGame'
import './dev.css'

type Force = 'higher' | 'lower' | null

const pct = (x: number) => `${Math.round(x * 100)}%`
const opposite = (d: Direction): Direction => (d === 'higher' ? 'lower' : 'higher')
/** The direction more likely to win from this state; never one that cannot win. */
const canLose = (s: GameState): boolean => {
  const d = likelier(s)
  return s.shelf.some((p) => (d === 'higher' ? p.rating < s.current.rating : p.rating > s.current.rating))
}
const likelier = (s: GameState): Direction => {
  const q = quote(s)
  if (q.higher.potIfCorrect === null) return 'lower'
  if (q.lower.potIfCorrect === null) return 'higher'
  return q.higher.probability >= q.lower.probability ? 'higher' : 'lower'
}

/** Mirrors Myner's internal debug menu: seeds, forced draws, ending jumps, live odds and the payout simulation. */
export function DevPanel({ game }: { game: UseGame }) {
  const [open, setOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= 900)
  const [seedText, setSeedText] = useState(String(game.seed))
  const [force, setForce] = useState<Force>(null)
  const [sim, setSim] = useState<SimResult[] | null>(null)
  const { state } = game
  const q = state ? quote(state) : null
  const forceBlocked =
    force !== null &&
    state !== null &&
    !state.shelf.some((p) => (force === 'higher' ? p.rating > state.current.rating : p.rating < state.current.rating))

  const applyForce = (f: Force) => {
    setForce(f)
    game.setDraw(f ? forceDraw(f) : defaultDraw)
  }

  /** Restart on the same seed, then drive the engine to the requested ending. Works from any rating. */
  const jump = (ending: 'bust' | 'perfect' | 'cashOut') => {
    game.restart(game.seed)
    const win = { direction: likelier, draw: (s: GameState) => forceDraw(likelier(s))(s) }
    if (ending === 'cashOut') return game.play([win, 'cashOut'])
    if (ending === 'bust') {
      // From 1.0 or 5.0 the first guess cannot lose, so it wins and the next one busts.
      const bust = { direction: likelier, draw: (s: GameState) => forceDraw(canLose(s) ? opposite(likelier(s)) : likelier(s))(s) }
      return game.play([bust, bust, bust])
    }
    game.play([win, win, win, win, win])
  }

  return (
    <aside className={`dev ${open ? 'dev-open' : ''}`} aria-label="Dev panel">
      {open ? (
        <button type="button" className="dev-toggle" onClick={() => setOpen(false)} aria-expanded>
          Hide dev
        </button>
      ) : (
        <button
          type="button"
          className="dev-corner"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-label="Open dev panel"
        >
          <WrenchIcon size={22} />
        </button>
      )}
      {open && (
        <div className="dev-body">
          <h2>Dev panel</h2>

          <section>
            <h3>Seed</h3>
            <div className="dev-row">
              <label>
                Seed
                <input value={seedText} inputMode="numeric" onChange={(e) => setSeedText(e.target.value)} />
              </label>
              <button
                type="button"
                onClick={() => {
                  const n = Number(seedText)
                  if (Number.isInteger(n) && n >= 0) game.restart(n)
                }}
              >
                Restart
              </button>
            </div>
            <p className="dev-note">
              Current seed {game.seed}. Share <code>?seed={game.seed}</code> to replay this shelf.
            </p>
          </section>

          <section>
            <h3>Next card</h3>
            <div className="dev-row">
              <button type="button" aria-pressed={force === 'higher'} onClick={() => applyForce('higher')}>
                Force next: higher
              </button>
              <button type="button" aria-pressed={force === 'lower'} onClick={() => applyForce('lower')}>
                Force next: lower
              </button>
              <button type="button" onClick={() => applyForce(null)}>
                Clear force
              </button>
            </div>
            {forceBlocked && state && (
              <p className="dev-warn" role="status" aria-label="Force warning">
                No card on the shelf is {force} than {state.current.rating.toFixed(1)}, so the force can't apply — the
                top card is drawn instead.
              </p>
            )}
          </section>

          <section>
            <h3>Jump to ending</h3>
            <div className="dev-row">
              <button type="button" disabled={!state} onClick={() => jump('bust')}>
                Jump to: Bust
              </button>
              <button type="button" disabled={!state} onClick={() => jump('perfect')}>
                Jump to: Perfect run
              </button>
              <button type="button" disabled={!state} onClick={() => jump('cashOut')}>
                Jump to: Cash out
              </button>
            </div>
          </section>

          {state && q && (
            <section>
              <h3>Live odds</h3>
              <table className="dev-table">
                <thead>
                  <tr>
                    <th />
                    <th>P(win)</th>
                    <th>×</th>
                    <th>EV</th>
                    <th>Pot if right</th>
                  </tr>
                </thead>
                <tbody>
                  {(['higher', 'lower'] as const).map((d) => (
                    <tr key={d}>
                      <th>{d}</th>
                      <td>{pct(q[d].probability)}</td>
                      <td>{q[d].multiplier?.toFixed(2) ?? '—'}</td>
                      <td>{q[d].multiplier ? (q[d].probability * q[d].multiplier!).toFixed(3) : '—'}</td>
                      <td>{q[d].potIfCorrect ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="dev-note">
                Pot {state.pot} · correct {state.correct}/{state.config.maxCorrect} · {state.shelf.length} left on the shelf
                · status {state.status}
              </p>
            </section>
          )}

          <section>
            <h3>Event log</h3>
            <ol className="dev-log">
              {game.events.slice(-10).map((e, i) => (
                <li key={i}>
                  <code>{JSON.stringify({ ...e, ...('revealed' in e ? { revealed: e.revealed.name } : {}) })}</code>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h3>Payout budget</h3>
            <button type="button" onClick={() => setSim(STRATEGIES.map((s) => simulate(s, { games: 20_000, seed: 1 })))}>
              Run simulation (20k games × {STRATEGIES.length} strategies)
            </button>
            {sim && (
              <table className="dev-table">
                <thead>
                  <tr>
                    <th>Strategy</th>
                    <th>Mean</th>
                    <th>Bust</th>
                    <th>5/5</th>
                  </tr>
                </thead>
                <tbody>
                  {sim.map((r) => (
                    <tr key={r.strategy}>
                      <th>{r.strategy}</th>
                      <td>{r.meanPayout.toFixed(1)}</td>
                      <td>{pct(r.bustRate)}</td>
                      <td>{pct(r.perfectRate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="dev-note">Budget: mean payout ≤ {state?.config.budgetMaxExpectedPayout ?? 75} grains per play.</p>
          </section>
        </div>
      )}
    </aside>
  )
}
