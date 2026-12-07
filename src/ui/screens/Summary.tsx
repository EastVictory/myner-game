import { summarize } from '../../engine'
import { GrainsIcon, NuggetIcon } from '../components/Icons'

export function Summary({ payout, onPlayAgain }: { payout: number; onPlayAgain(): void }) {
  const { lines, nuggets } = summarize(payout)
  return (
    <main className="screen summary">
      <h1 className="plank">Review summary</h1>
      <div className="board">
        <section className="ticket">
          <h2 className="ticket-brand">MYNER</h2>
          <p className="ticket-sub">Review reward · Cactus Cola</p>
          <ul className="ticket-lines">
            {lines.map((l) => (
              <li key={l.label} data-testid={`summary-line-${l.label}`}>
                <span>{l.label}</span>
                <span className="grains">
                  <span>+{l.grains}</span>
                  <GrainsIcon size={20} />
                </span>
              </li>
            ))}
          </ul>
          <div className="ticket-total">
            <span>Total</span>
            <span data-testid="summary-total" className="ticket-total-value">
              {nuggets.toFixed(2)} <NuggetIcon size={26} />
              <span className="sr-only">nuggets</span>
            </span>
          </div>
        </section>
      </div>
      <img className="corner-mort" src="/characters/mort_static_profile_picture.png" alt="" />
      <button type="button" className="btn btn-primary" onClick={onPlayAgain}>
        Play again
      </button>
    </main>
  )
}
