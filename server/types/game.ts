export type TileStatus = 'correct' | 'present' | 'absent' | 'empty';
export type GameStatus = 'in_progress' | 'won' | 'lost';

export interface TileFeedback {
  letter: string;
  status: TileStatus;
}

export interface GuessEntry {
  word: string;
  tiles: TileFeedback[];
}

export interface GameEntity {
  id: string;
  solution: string;
  status: GameStatus;
  maxAttempts: number;
  wordLength: number;
  guesses: GuessEntry[];
  keyboard: Record<string, TileStatus>;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedGame {
  id: string;
  status: GameStatus;
  attemptsLeft: number;
  maxAttempts: number;
  wordLength: number;
  guesses: GuessEntry[];
  keyboard: Record<string, TileStatus>;
  createdAt: string;
  updatedAt: string;
  solution: string | null;
}
