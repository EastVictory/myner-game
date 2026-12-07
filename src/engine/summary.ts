export interface SummaryLine {
  label: string
  grains: number
}

/** The member's mock lifetime balance before this activity, in nuggets. */
export const STARTING_BALANCE_NUGGETS = 33.91

const QUESTIONS = 3
const GRAINS_PER_QUESTION = 50
const COMPLETION_BONUS = 100
const GRAINS_PER_NUGGET = 100

/** What the member earned from the whole activity: review survey plus game. */
export function summarize(gamePayout: number): { lines: SummaryLine[]; totalGrains: number; nuggets: number } {
  const lines: SummaryLine[] = [
    { label: `Review questions (${QUESTIONS} × ${GRAINS_PER_QUESTION})`, grains: QUESTIONS * GRAINS_PER_QUESTION },
    { label: 'Completion bonus', grains: COMPLETION_BONUS },
    { label: "Mr. Winks' game", grains: gamePayout },
  ]
  const totalGrains = lines.reduce((sum, l) => sum + l.grains, 0)
  return { lines, totalGrains, nuggets: totalGrains / GRAINS_PER_NUGGET }
}
