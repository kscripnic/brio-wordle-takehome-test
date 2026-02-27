import { GAME_STATUS } from '../constants/gameConstants';
import type { GameEntity, SerializedGame } from '../types/game';

export const serializeGame = (game: GameEntity): SerializedGame => ({
  id: game.id,
  status: game.status,
  attemptsLeft: game.maxAttempts - game.guesses.length,
  maxAttempts: game.maxAttempts,
  wordLength: game.wordLength,
  guesses: game.guesses,
  keyboard: game.keyboard,
  createdAt: game.createdAt,
  updatedAt: game.updatedAt,
  solution: game.status === GAME_STATUS.IN_PROGRESS ? null : game.solution,
});
