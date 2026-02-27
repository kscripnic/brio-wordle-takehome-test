import { TILE_STATUS } from '../constants/game';
import type { Guess, Tile } from '../types/game';

interface BuildBoardRowsArgs {
  guesses: Guess[];
  currentGuess: string;
  maxAttempts: number;
  wordLength: number;
}

export const buildBoardRows = ({ guesses, currentGuess, maxAttempts, wordLength }: BuildBoardRowsArgs): Tile[][] => {
  const rows: Tile[][] = [];

  guesses.forEach((guess) => {
    rows.push(
      guess.tiles.map((tile) => ({
        letter: tile.letter.toUpperCase(),
        status: tile.status,
      }))
    );
  });

  if (rows.length < maxAttempts) {
    const focusedIndex = currentGuess.length < wordLength ? currentGuess.length : null;
    const currentTiles: Tile[] = Array.from({ length: wordLength }, (_, index) => ({
      letter: currentGuess[index]?.toUpperCase() || '',
      status: TILE_STATUS.EMPTY,
      active: Boolean(currentGuess[index]),
      focused: index === focusedIndex,
    }));
    rows.push(currentTiles);
  }

  while (rows.length < maxAttempts) {
    rows.push(
      Array.from({ length: wordLength }, () => ({
        letter: '',
        status: TILE_STATUS.EMPTY,
      }))
    );
  }

  return rows;
};
