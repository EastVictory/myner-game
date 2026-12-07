export * from './types'
export { LEAD_IN_PRODUCT, PRODUCTS } from './catalog'
export { REWARD_CONFIG } from './config'
export { defaultDraw, forceDraw, type DrawFn } from './draw'
export {
  cashOut,
  createGame,
  guess,
  isPotCapped,
  payout,
  quote,
  type GameEvent,
  type GameState,
  type GameStatus,
  type Quote,
  type Step,
} from './game'
export { STARTING_BALANCE_NUGGETS, summarize, type SummaryLine } from './summary'
export { STRATEGIES, simulate, type SimResult, type Strategy } from './simulate'
