import { useState } from 'react'
import { LEAD_IN_PRODUCT } from '../../engine'
import { ProductCard } from '../components/ProductCard'
import { SpeechBubble } from '../components/SpeechBubble'
import { StarPicker } from '../components/StarPicker'

/** Stand-in for the end of the scan + review activity: the member's product and rating. */
export function LeadIn({ onPlay }: { onPlay(rating: number): void }) {
  const [rating, setRating] = useState(4)
  return (
    <main className="screen leadin">
      <h1 className="plank">Review complete!</h1>
      <div className="host-row">
        <img className="host" src="/characters/miss-kiss.svg" alt="Miss Kiss" />
        <SpeechBubble>Thanks for the review, sugar! Mr. Winks has a little game for you.</SpeechBubble>
      </div>
      <ProductCard product={LEAD_IN_PRODUCT} rating={rating} label="You scanned" />
      <div className="rate-group">
        <p className="hint">How did you rate it?</p>
        <StarPicker value={rating} onChange={setRating} />
      </div>
      <button type="button" className="btn btn-primary btn-bottom" onClick={() => onPlay(rating)}>
        Play Mr. Winks' game
      </button>
    </main>
  )
}
