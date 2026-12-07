import { NuggetIcon, SackIcon } from './Icons'

interface Props {
  balance: number
  left?: React.ReactNode
}

/** Top bar with the member's nugget balance on a sack pill, as in the Myner app. */
export function Header({ balance, left }: Props) {
  return (
    <header className="header">
      <div className="header-left">{left}</div>
      <div className="balance" aria-label={`Balance ${balance.toFixed(2)} nuggets`}>
        <SackIcon className="balance-sack" size={34} />
        <span className="balance-value">{balance.toFixed(2)}</span>
        <NuggetIcon size={16} />
      </div>
    </header>
  )
}
