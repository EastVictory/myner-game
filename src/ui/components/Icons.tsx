/**
 * Hand-drawn SVG icons in the style of the Myner app (outlined, warm golds and browns).
 * All are decorative: callers provide the accessible text.
 */

interface IconProps {
  className?: string
  size?: number
}

/** White line-art pickaxe, as in the Mine's "⛏ 4/5" counter. */
export function PickaxeIcon({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path d="M9.6 4.4 20 21" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M1.8 11.2C4.6 3.6 12.6.6 19.6 3.4 12.8 2.8 6.8 5.6 1.8 11.2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

/** Faceted gold nugget: the app's "nuggets" currency (totals and balance). */
export function NuggetIcon({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size * 0.82} viewBox="0 0 24 20" aria-hidden="true">
      <polygon
        points="4,6 9.5,2 17,2.8 22,9 19,16.5 10,18.2 2.5,13"
        fill="#f2a516"
        stroke="#6b3410"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon points="9.5,2 17,2.8 13.5,8 7.2,8.2" fill="#ffd968" />
      <polygon points="7.2,8.2 13.5,8 15,13.4 9.2,14.2" fill="#ffc53d" />
      <polygon points="13.5,8 22,9 19,16.5 15,13.4" fill="#e08912" />
      <polygon points="2.5,13 7.2,8.2 9.2,14.2 10,18.2" fill="#e8961a" />
      <path d="M7.8 5.2 10.6 3.7" stroke="#fff6c8" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

/** A little pile of gold grains with a sparkle: the app's "grains" reward unit. */
export function GrainsIcon({ className, size = 22 }: IconProps) {
  return (
    <svg className={className} width={size} height={size * 0.64} viewBox="0 0 28 18" aria-hidden="true">
      <path
        d="M1.5 16C5.5 9.5 9.5 7.5 13.5 7.5S21.5 9.5 25.5 16Z"
        fill="#f5c542"
        stroke="#8a5a10"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M7.5 12.6C9.6 10.6 11.6 9.9 13.6 9.9" stroke="#fff3b0" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path
        d="M22.5 1.2l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z"
        fill="#fff3b0"
        stroke="#8a5a10"
        strokeWidth=".7"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Brown money sack spilling gold, as on the balance pill. */
export function SackIcon({ className, size = 30 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M11.5 9.5C6.5 13 4.5 19 5.2 23.6 6 28 10 29.2 16 29.2s10-1.2 10.8-5.6c.7-4.6-1.3-10.6-6.3-14.1Z"
        fill="#9a5a2b"
        stroke="#3d1f0d"
        strokeWidth="1.7"
      />
      <path d="M11.5 9.5 13 3.8l3 2 3-2 1.5 5.7Z" fill="#b86f37" stroke="#3d1f0d" strokeWidth="1.7" strokeLinejoin="round" />
      <rect x="10.6" y="8.2" width="10.8" height="2.8" rx="1.4" fill="#e8b04a" stroke="#3d1f0d" strokeWidth="1.2" />
      <path d="M9 16.5c1.6-2 3-2.8 4.6-3" stroke="#c48552" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path
        d="M1.2 30.2c2.8-5 7.6-6 10.8-3 2.2-2.4 6.2-2.4 8.4 3Z"
        fill="#f5c542"
        stroke="#8a5a10"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Gold coin with a pickaxe stamp and a thick orange rim, for the win shower. */
export function CoinIcon({ className, size = 56 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#e8901a" stroke="#6b3410" strokeWidth="3" />
      <circle cx="32" cy="32" r="21.5" fill="#ffc93c" stroke="#c76d0e" strokeWidth="2.5" />
      <g stroke="#b5620c" strokeWidth="3.6" strokeLinecap="round" fill="none">
        <path d="M19 27.5c7-8 19-8 26 0" />
        <path d="M32.6 22 25 46" />
      </g>
      <path d="M17 15.5c5-4.2 12-5.4 18-4.2" stroke="#fff3b0" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Wrench, as on the app's orange corner dev button. */
export function WrenchIcon({ className, size = 22 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M20.6 6.3a5.2 5.2 0 0 1-6.9 6.1L6.2 19.9a2.1 2.1 0 0 1-3-3l7.5-7.5a5.2 5.2 0 0 1 6.1-6.9l-3 3 .5 2.6 2.6.5Z"
        fill="#fff"
      />
    </svg>
  )
}

/** Four-point sparkle used in win effects. */
export function SparkleIcon({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 0l2.4 7.6L20 10l-7.6 2.4L10 20l-2.4-7.6L0 10l7.6-2.4z" fill="#fff3b0" stroke="#c98a12" strokeWidth=".8" />
    </svg>
  )
}
