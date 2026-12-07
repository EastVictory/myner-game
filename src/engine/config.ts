import type { RewardConfig } from './types'

/**
 * The reward economy, in gold grains (100 grains = 1 nugget).
 * Changing any value must keep simulate.test.ts (the payout budget) green.
 */
export const REWARD_CONFIG: RewardConfig = {
  basePot: 50,
  maxCorrect: 5,
  targetStepReturn: 1.05,
  maxMultiplier: 8,
  maxPot: 1000,
  budgetMaxExpectedPayout: 75,
}
