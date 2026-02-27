import type { CustomWordValidation, GameState } from '../types/game';

const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const parseResponse = async <T>(response: Response, fallbackMessage = 'Request failed'): Promise<T> => {
  const contentType = response.headers.get('content-type') || '';
  let data: any;

  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => ({}));
  } else {
    const text = await response.text().catch(() => '');
    data = { error: text };
  }

  if (!response.ok) {
    throw new Error(data.error || `${response.status} ${response.statusText}`.trim() || fallbackMessage);
  }

  return data as T;
};

export const createGame = async (solution?: string): Promise<GameState> => {
  const response = await fetch(`${BASE_URL}/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ solution }),
  });

  return parseResponse<GameState>(response, 'Failed to create game');
};

export const submitGuess = async (gameId: string, guess: string): Promise<GameState> => {
  const response = await fetch(`${BASE_URL}/games/${gameId}/guesses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ guess }),
  });

  return parseResponse<GameState>(response, 'Failed to submit guess');
};

export const restartGame = async (gameId: string, solution?: string): Promise<GameState> => {
  const response = await fetch(`${BASE_URL}/games/${gameId}/restart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ solution }),
  });

  return parseResponse<GameState>(response, 'Failed to restart game');
};

export const validateCustomWord = async (word: string): Promise<CustomWordValidation> => {
  const response = await fetch(`${BASE_URL}/words/validate?word=${encodeURIComponent(word)}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (response.status === 404) {
    throw new Error('Validation endpoint unavailable. Restart backend server.');
  }

  return parseResponse<CustomWordValidation>(response, 'Failed to validate custom word');
};
