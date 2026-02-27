import { randomUUID } from 'crypto';
import env from '../config/env';
import { GAME_STATUS, TILE_STATUS } from '../constants/gameConstants';
import { VALID_WORD_SET, WORDS } from '../constants/words';
import { deleteGame, findGameById, saveGame } from '../repositories/gameRepository';
import type { GameEntity, SerializedGame, TileFeedback, TileStatus } from '../types/game';
import { serializeGame } from '../utils/gameSerializer';
import { HttpError } from '../utils/httpError';
import { evaluateGuess } from '../utils/wordEvaluator';

const KEYBOARD_PRIORITY: Record<TileStatus, number> = {
  empty: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

const createKeyboardState = (): Record<string, TileStatus> => {
  const keyboard: Record<string, TileStatus> = {};
  'abcdefghijklmnopqrstuvwxyz'.split('').forEach((letter) => {
    keyboard[letter] = TILE_STATUS.EMPTY;
  });
  return keyboard;
};

const getRandomWord = (): string => WORDS[Math.floor(Math.random() * WORDS.length)];

const normalizeAndValidateCustomSolution = (customSolution?: string | null): string | null => {
  if (typeof customSolution === 'undefined' || customSolution === null || customSolution === '') {
    return null;
  }

  if (typeof customSolution !== 'string') {
    throw new HttpError(400, 'Custom solution must be a string');
  }

  const normalized = customSolution.trim().toLowerCase();

  if (normalized.length !== env.game.wordLength) {
    throw new HttpError(400, `Custom solution must have exactly ${env.game.wordLength} letters`);
  }

  if (!/^[a-z]+$/.test(normalized)) {
    throw new HttpError(400, 'Custom solution must contain only letters');
  }

  if (!VALID_WORD_SET.has(normalized)) {
    throw new HttpError(400, 'Custom solution is not in dictionary');
  }

  return normalized;
};

const validateCustomSolution = (customSolution?: string): { isValid: boolean; message: string } => {
  if (typeof customSolution !== 'string') {
    return { isValid: false, message: 'Custom solution must be a string' };
  }

  try {
    normalizeAndValidateCustomSolution(customSolution);
    return { isValid: true, message: 'Valid custom word' };
  } catch (error) {
    const err = error as Error;
    return { isValid: false, message: err.message };
  }
};

const createGameEntity = (customSolution?: string | null): GameEntity => ({
  id: randomUUID(),
  solution: normalizeAndValidateCustomSolution(customSolution) || getRandomWord(),
  status: GAME_STATUS.IN_PROGRESS,
  maxAttempts: env.game.maxAttempts,
  wordLength: env.game.wordLength,
  guesses: [],
  keyboard: createKeyboardState(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const getGameOrThrow = (gameId: string): GameEntity => {
  const game = findGameById(gameId);
  if (!game) {
    throw new HttpError(404, 'Game not found');
  }
  return game;
};

const validateGuess = (game: GameEntity, guess: unknown): string => {
  if (game.status !== GAME_STATUS.IN_PROGRESS) {
    throw new HttpError(409, 'Game is already finished. Start a new game.');
  }

  if (typeof guess !== 'string') {
    throw new HttpError(400, 'Guess must be a string');
  }

  const normalizedGuess = guess.trim().toLowerCase();

  if (normalizedGuess.length !== game.wordLength) {
    throw new HttpError(400, `Guess must have exactly ${game.wordLength} letters`);
  }

  if (!/^[a-z]+$/.test(normalizedGuess)) {
    throw new HttpError(400, 'Guess must contain only letters');
  }

  if (!VALID_WORD_SET.has(normalizedGuess)) {
    throw new HttpError(400, 'Word not in dictionary');
  }

  return normalizedGuess;
};

const applyKeyboardFeedback = (game: GameEntity, evaluatedTiles: TileFeedback[]): void => {
  evaluatedTiles.forEach((tile) => {
    const currentStatus = game.keyboard[tile.letter] || TILE_STATUS.EMPTY;
    if (KEYBOARD_PRIORITY[tile.status] > KEYBOARD_PRIORITY[currentStatus]) {
      game.keyboard[tile.letter] = tile.status;
    }
  });
};

const finalizeGameStatus = (game: GameEntity, guess: string): void => {
  if (guess === game.solution) {
    game.status = GAME_STATUS.WON;
    return;
  }

  if (game.guesses.length >= game.maxAttempts) {
    game.status = GAME_STATUS.LOST;
  }
};

const createGame = (customSolution?: string): SerializedGame => {
  const game = createGameEntity(customSolution);
  saveGame(game);
  return serializeGame(game);
};

const getGameState = (gameId: string): SerializedGame => {
  const game = getGameOrThrow(gameId);
  return serializeGame(game);
};

const submitGuess = (gameId: string, guess: unknown): SerializedGame => {
  const game = getGameOrThrow(gameId);
  const normalizedGuess = validateGuess(game, guess);
  const evaluatedTiles = evaluateGuess(normalizedGuess, game.solution);

  game.guesses.push({
    word: normalizedGuess,
    tiles: evaluatedTiles,
  });

  applyKeyboardFeedback(game, evaluatedTiles);
  finalizeGameStatus(game, normalizedGuess);
  game.updatedAt = new Date().toISOString();
  saveGame(game);

  return serializeGame(game);
};

const restartGame = (gameId: string, customSolution?: string): SerializedGame => {
  getGameOrThrow(gameId);
  deleteGame(gameId);
  const newGame = createGameEntity(customSolution);
  saveGame(newGame);
  return serializeGame(newGame);
};

export default {
  createGame,
  getGameState,
  submitGuess,
  restartGame,
  validateCustomSolution,
};
