import type { Product } from '../../engine'
import { SparkleIcon } from './Icons'

interface Props {
  product?: Product
  rating?: number
  label?: string
  /** Shown face-down when no product is given. */
  state?: 'idle' | 'correct' | 'wrong' | 'tie' | 'reveal'
}

export function ProductCard({ product, rating, label, state = 'idle' }: Props) {
  if (!product) {
    return (
      <div className="card card-back" aria-label="Next item, face down">
        <span className="card-back-mark">?</span>
        {label && <span className="card-label">{label}</span>}
      </div>
    )
  }
  return (
    <div className={`card card-${state}`} aria-label={`${product.name}, rated ${rating?.toFixed(1)}`}>
      {label && <span className="card-label">{label}</span>}
      <span className="card-icon" aria-hidden>
        {product.icon}
      </span>
      <span className="card-name">{product.name}</span>
      <span className="card-rating">★ {rating?.toFixed(1)}</span>
      {state === 'correct' && (
        <span className="sparkles" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <SparkleIcon key={i} className={`sparkle sparkle-${i}`} size={14 + (i % 3) * 6} />
          ))}
        </span>
      )}
    </div>
  )
}
