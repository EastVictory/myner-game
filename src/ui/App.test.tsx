import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

beforeEach(() => {
  window.history.replaceState(null, '', '/?seed=1')
})

describe('App flow', () => {
  it('lead-in → game → cash out → summary', async () => {
    const user = userEvent.setup()
    render(<App revealMs={0} />)

    expect(screen.getByText(/Thanks for the review/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Rate 4 stars' }))
    await user.click(screen.getByRole('button', { name: /play/i }))

    await user.click(await screen.findByRole('button', { name: /cash out/i }))
    await user.click(await screen.findByRole('button', { name: /continue/i }))

    const gameLine = await screen.findByTestId("summary-line-Mr. Winks' game")
    expect(within(gameLine).getByText('+50')).toBeInTheDocument()
    expect(screen.getByTestId('summary-total')).toHaveTextContent('3.00')
  })
})
