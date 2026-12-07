import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../ui/App'

async function startGame(search: string, stars = 3.5) {
  window.history.replaceState(null, '', `/${search}`)
  const user = userEvent.setup()
  render(<App revealMs={0} />)
  await user.click(screen.getByRole('button', { name: `Rate ${stars} stars` }))
  await user.click(screen.getByRole('button', { name: /play/i }))
  return user
}

const potText = () => screen.getByTestId('pot').textContent ?? ''
const panel = () => screen.queryByRole('complementary', { name: /dev panel/i })

describe('dev panel', () => {
  it('only renders with ?dev', async () => {
    await startGame('?seed=1')
    expect(panel()).toBeNull()
  })

  it('renders with ?dev', async () => {
    await startGame('?dev&seed=1')
    expect(panel()).toBeInTheDocument()
  })

  it('force next higher makes a Higher guess win the quoted pot', async () => {
    const user = await startGame('?dev&seed=1')
    const quoted = screen.getByRole('button', { name: /^higher/i }).textContent!.match(/\d+/)![0]
    await user.click(screen.getByRole('button', { name: 'Force next: higher' }))
    await user.click(screen.getByRole('button', { name: /^higher/i }))
    expect(potText()).toContain(quoted)
  })

  it.each([
    ['Bust', /bust!/i],
    ['Perfect run', /perfect run!/i],
    ['Cash out', /cashed out!/i],
  ])('jump to %s shows that ending', async (name, heading) => {
    const user = await startGame('?dev&seed=1')
    await user.click(screen.getByRole('button', { name: `Jump to: ${name}` }))
    expect(await screen.findByRole('heading', { name: heading }, { timeout: 5000 })).toBeInTheDocument()
  })

  it('restart with a seed reproduces the shelf', async () => {
    const user = await startGame('?dev&seed=1')
    const seedInput = screen.getByLabelText('Seed')
    const reveal = async () => {
      await user.clear(seedInput)
      await user.type(seedInput, '123')
      await user.click(screen.getByRole('button', { name: 'Restart' }))
      await user.click(screen.getByRole('button', { name: 'Force next: higher' }))
      await user.click(screen.getByRole('button', { name: 'Clear force' }))
      await user.click(screen.getByRole('button', { name: /^lower/i }))
      const revealed = screen.getAllByLabelText(/, rated /).at(-1)!.getAttribute('aria-label')
      await waitFor(() => expect(screen.getByRole('button', { name: 'Restart' })).toBeEnabled())
      return revealed
    }
    const first = await reveal()
    expect(await reveal()).toBe(first)
  })

  it('typing in the seed box does not trigger game shortcuts', async () => {
    const user = await startGame('?dev&seed=1')
    await user.type(screen.getByLabelText('Seed'), '{ArrowLeft}c')
    expect(screen.getByLabelText('Guesses used')).toHaveTextContent('0/5')
    expect(screen.queryByRole('heading', { name: /cashed out/i })).toBeNull()
  })

  it.each([
    [5, 'Bust', /bust!/i],
    [1, 'Perfect run', /perfect run!/i],
    [1, 'Cash out', /cashed out!/i],
  ])('at rating %s, jump to %s still works', async (stars, name, heading) => {
    const user = await startGame('?dev&seed=1', stars)
    await user.click(screen.getByRole('button', { name: `Jump to: ${name}` }))
    expect(await screen.findByRole('heading', { name: heading }, { timeout: 5000 })).toBeInTheDocument()
  })

  it('warns when a forced draw cannot apply', async () => {
    const user = await startGame('?dev&seed=1', 5)
    expect(screen.queryByRole('status', { name: /force/i })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Force next: higher' }))
    expect(screen.getByRole('status', { name: /force/i })).toHaveTextContent(/no card on the shelf is higher than 5\.0/i)
  })
})
