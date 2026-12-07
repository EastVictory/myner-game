const MAX_SEED = 2 ** 32 - 1

/** Reads `?dev` and `?seed=` from the URL. A bad seed is ignored rather than producing NaN games. */
export function parseParams(search: string): { dev: boolean; seed: number | null } {
  const params = new URLSearchParams(search)
  const devValue = params.get('dev')
  const dev = devValue !== null && devValue !== '0' && devValue !== 'false'
  const raw = params.get('seed') ?? ''
  const seed = /^\d+$/.test(raw) && Number(raw) <= MAX_SEED ? Number(raw) : null
  return { dev, seed }
}
