import { CoinIcon } from './Icons'

/**
 * Gold coins tumbling down, echoing the app's "YOU WIN" shower.
 * Positions are deterministic (no Math.random in render). Hidden under reduced motion.
 */
export function CoinShower({ count = 18 }: { count?: number }) {
  const coins = Array.from({ length: count }, (_, i) => ({
    left: (i * 37 + 7) % 92,
    delay: (i * 0.29) % 2.4,
    duration: 2.2 + ((i * 0.53) % 1.6),
    size: 34 + ((i * 13) % 30),
  }))
  return (
    <div className="coins" aria-hidden>
      {coins.map((c, i) => (
        <span
          key={i}
          className="coin"
          style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`, animationDuration: `${c.duration}s` }}
        >
          <CoinIcon size={c.size} />
        </span>
      ))}
    </div>
  )
}
