import type { GameStatus, TileStatus } from '../types/game';

export const TILE_STATUS: Record<string, TileStatus> = {
  CORRECT: 'correct',
  PRESENT: 'present',
  ABSENT: 'absent',
  EMPTY: 'empty',
};

export const GAME_STATUS: Record<string, GameStatus> = {
  IN_PROGRESS: 'in_progress',
  WON: 'won',
  LOST: 'lost',
};
