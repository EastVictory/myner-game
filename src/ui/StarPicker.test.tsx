import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { StarPicker } from './components/StarPicker'

function Harness({ initial }: { initial: number }) {
  const [value, setValue] = useState(initial)
  return <StarPicker value={value} onChange={setValue} />
}

describe('StarPicker steppers', () => {
  it('+ raises the rating by half a star', async () => {
    render(<Harness initial={4} />)
    await userEvent.click(screen.getByRole('button', { name: 'Raise rating by half a star' }))
    expect(screen.getByText('4.5')).toBeInTheDocument()
  })

  it('− lowers the rating by half a star', async () => {
    render(<Harness initial={4} />)
    await userEvent.click(screen.getByRole('button', { name: 'Lower rating by half a star' }))
    expect(screen.getByText('3.5')).toBeInTheDocument()
  })

  it('steppers stop at 1 and 5', () => {
    const { unmount } = render(<Harness initial={5} />)
    expect(screen.getByRole('button', { name: 'Raise rating by half a star' })).toBeDisabled()
    unmount()
    render(<Harness initial={1} />)
    expect(screen.getByRole('button', { name: 'Lower rating by half a star' })).toBeDisabled()
  })
})
