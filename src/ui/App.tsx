import { useMemo, useState } from 'react'
import { payout, STARTING_BALANCE_NUGGETS, summarize } from '../engine'
import { DevPanel } from '../dev/DevPanel'
import { Header } from './components/Header'
import { PickaxeIcon } from './components/Icons'
import { parseParams } from './params'
import { Game } from './screens/Game'
import { LeadIn } from './screens/LeadIn'
import { Summary } from './screens/Summary'
import { useGame } from './useGame'
import './theme.css'

type Screen = 'leadIn' | 'game' | 'summary'

const randomSeed = () => Math.floor(Math.random() * 2 ** 32)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function App({ revealMs }: { revealMs?: number }) {
  const params = useMemo(() => parseParams(window.location.search), [])
  const game = useGame({
    seed: params.seed ?? randomSeed(),
    revealMs: revealMs ?? (prefersReducedMotion() ? 0 : 900),
  })
  const [screen, setScreen] = useState<Screen>('leadIn')
  const [balance, setBalance] = useState(STARTING_BALANCE_NUGGETS)
  const finalPayout = game.state ? payout(game.state) : 0

  const toSummary = () => {
    setBalance((b) => Math.round((b + summarize(finalPayout).nuggets) * 100) / 100)
    setScreen('summary')
  }

  return (
    <div className="app">
      <div className={`phone phone-${screen}`}>
        <Header
          balance={balance}
          left={
            screen === 'game' && game.state ? (
              <span className="progress" aria-label="Guesses used">
                <PickaxeIcon size={18} />
                {game.state.history.length - 1}/{game.state.config.maxCorrect}
              </span>
            ) : null
          }
        />
        {screen === 'leadIn' && (
          <LeadIn
            onPlay={(rating) => {
              game.start(rating)
              setScreen('game')
            }}
          />
        )}
        {screen === 'game' && <Game game={game} onContinue={toSummary} />}
        {screen === 'summary' && (
          <Summary
            payout={finalPayout}
            onPlayAgain={() => {
              game.restart(randomSeed())
              setScreen('leadIn')
            }}
          />
        )}
      </div>
      {params.dev && <DevPanel game={game} />}
    </div>
  )
}
