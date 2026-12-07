interface Props {
  value: number
  onChange(value: number): void
}

const MIN = 1
const MAX = 5
const STEP = 0.5

/**
 * Half-step star rating. Tapping a star's left or right half picks x.5 or x.0; the
 * 48px − / + steppers give an exact, easy-to-hit control on small phones.
 */
export function StarPicker({ value, onChange }: Props) {
  return (
    <div className="stars-picker">
      <div className="stars" role="group" aria-label="Your rating">
        <button
          type="button"
          className="stepper"
          aria-label="Lower rating by half a star"
          disabled={value <= MIN}
          onClick={() => onChange(Math.max(MIN, value - STEP))}
        >
          −
        </button>
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = value >= star ? 'full' : value >= star - 0.5 ? 'half' : 'empty'
          return (
            <span key={star} className={`star star-${fill}`}>
              ★
              {[star - 0.5, star]
                .filter((v) => v >= MIN)
                .map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={v === star ? 'star-hit star-hit-full' : 'star-hit star-hit-half'}
                    aria-label={`Rate ${v} stars`}
                    aria-pressed={value === v}
                    onClick={() => onChange(v)}
                  />
                ))}
            </span>
          )
        })}
        <button
          type="button"
          className="stepper"
          aria-label="Raise rating by half a star"
          disabled={value >= MAX}
          onClick={() => onChange(Math.min(MAX, value + STEP))}
        >
          +
        </button>
      </div>
      <span className="stars-value">{value.toFixed(1)}</span>
    </div>
  )
}
