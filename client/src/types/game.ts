export type TileStatus = 'correct' | 'present' | 'absent' | 'empty';
export type GameStatus = 'in_progress' | 'won' | 'lost';

export interface Tile {
  letter: string;
  status: TileStatus;
  active?: boolean;
  focused?: boolean;
}

export interface Guess {
  word: string;
  tiles: Tile[];
}

export interface GameState {
  id: string;
  status: GameStatus;
  attemptsLeft: number;
  maxAttempts: number;
  wordLength: number;
  guesses: Guess[];
  keyboard: Record<string, TileStatus>;
  createdAt: string;
  updatedAt: string;
  solution: string | null;
}

export interface CustomWordValidation {
  isValid: boolean;
  message: string;
}
