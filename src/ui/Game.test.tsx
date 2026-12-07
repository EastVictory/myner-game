import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { createGame, quote } from '../engine'
import App from './App'

const SEED = 7

async function startGame(stars: number) {
  const user = userEvent.setup()
  render(<App revealMs={0} />)
  await user.click(screen.getByRole('button', { name: `Rate ${stars} stars` }))
  await user.click(screen.getByRole('button', { name: /play/i }))
  return user
}

const higher = () => screen.getByRole('button', { name: /^higher/i })
const lower = () => screen.getByRole('button', { name: /^lower/i })
const progress = () => screen.getByLabelText('Guesses used')

beforeEach(() => {
  window.history.replaceState(null, '', `/?seed=${SEED}`)
})

describe('game screen', () => {
  it('buttons show the pot each guess would win', async () => {
    await startGame(4)
    const q = quote(createGame({ seed: SEED, memberRating: 4 }).state)
    expect(higher()).toHaveTextContent(`${q.higher.potIfCorrect}`)
    expect(lower()).toHaveTextContent(`${q.lower.potIfCorrect}`)
  })

  it('double clicking a guess applies exactly one guess', async () => {
    const user = await startGame(4)
    // Pick the side that will be correct so the game keeps going after one guess.
    const first = createGame({ seed: SEED, memberRating: 4 }).state.shelf[0]!
    await user.dblClick(first.rating > 4 ? higher() : lower())
    expect(progress()).toHaveTextContent('1/5')
  })

  it('rating 5 disables Higher, and its keyboard shortcut does nothing', async () => {
    const user = await startGame(5)
    expect(higher()).toBeDisabled()
    await user.keyboard('{ArrowRight}')
    await user.keyboard('h')
    expect(progress()).toHaveTextContent('0/5')
  })

  it('keyboard: ArrowLeft guesses lower, C cashes out', async () => {
    const user = await startGame(5) // lower always wins from 5
    await user.keyboard('{ArrowLeft}')
    expect(progress()).toHaveTextContent('1/5')
    const cash = screen.getByRole('button', { name: /cash out/i })
    await waitFor(() => expect(cash).toBeEnabled())
    await user.keyboard('c')
    expect(await screen.findByRole('heading', { name: /cashed out/i })).toBeInTheDocument()
  })

  it('a bust is softened in character and still pays the survey', async () => {
    const user = await startGame(4)
    const first = createGame({ seed: SEED, memberRating: 4 }).state.shelf[0]!
    await user.click(first.rating > 4 ? lower() : higher())
    expect(await screen.findByText(/So close, partner!/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /continue/i }))
    const gameLine = await screen.findByTestId("summary-line-Mr. Winks' game")
    expect(within(gameLine).getByText('+0')).toBeInTheDocument()
  })

  it('shortcuts ignore modifier keys: Ctrl+C / Cmd+C copy, they do not cash out', async () => {
    const user = await startGame(4)
    await user.keyboard('{Control>}c{/Control}')
    await user.keyboard('{Meta>}c{/Meta}')
    await user.keyboard('{Control>}l{/Control}')
    expect(screen.queryByRole('heading', { name: /cashed out/i })).toBeNull()
    expect(progress()).toHaveTextContent('0/5')
  })

  it('the ending is a modal dialog that keeps keyboard focus on Continue', async () => {
    const user = await startGame(4)
    await user.click(screen.getByRole('button', { name: /cash out/i }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    const cont = within(dialog).getByRole('button', { name: /continue/i })
    expect(cont).toHaveFocus()
    await user.tab()
    expect(cont).toHaveFocus()
    await user.tab({ shift: true })
    expect(cont).toHaveFocus()
  })
})
