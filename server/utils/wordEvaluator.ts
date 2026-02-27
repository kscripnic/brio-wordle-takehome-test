import { TILE_STATUS } from '../constants/gameConstants';
import type { TileFeedback } from '../types/game';

export const evaluateGuess = (guess: string, solution: string): TileFeedback[] => {
  const result: TileFeedback[] = Array.from({ length: solution.length }, (_, index) => ({
    letter: guess[index],
    status: TILE_STATUS.ABSENT,
  }));

  const remaining: Record<string, number> = {};

  for (let i = 0; i < solution.length; i += 1) {
    const solutionLetter = solution[i];
    if (guess[i] === solutionLetter) {
      result[i].status = TILE_STATUS.CORRECT;
    } else {
      remaining[solutionLetter] = (remaining[solutionLetter] || 0) + 1;
    }
  }

  for (let i = 0; i < solution.length; i += 1) {
    if (result[i].status === TILE_STATUS.CORRECT) {
      continue;
    }

    const guessLetter = guess[i];
    if (remaining[guessLetter] > 0) {
      result[i].status = TILE_STATUS.PRESENT;
      remaining[guessLetter] -= 1;
    }
  }

  return result;
};
