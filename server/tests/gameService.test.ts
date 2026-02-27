import { beforeEach, describe, expect, it } from 'vitest';
import gameService from '../services/gameService';
import { clearGames } from '../repositories/gameRepository';

describe('gameService', () => {
  beforeEach(() => {
    clearGames();
  });

  it('creates game with custom valid solution and hides solution while in progress', () => {
    const game = gameService.createGame('react');

    expect(game.status).toBe('in_progress');
    expect(game.solution).toBeNull();
    expect(game.wordLength).toBe(5);
    expect(game.attemptsLeft).toBe(6);
  });

  it('wins game when correct guess is submitted', () => {
    const game = gameService.createGame('react');
    const updated = gameService.submitGuess(game.id, 'react');

    expect(updated.status).toBe('won');
    expect(updated.solution).toBe('react');
    expect(updated.guesses).toHaveLength(1);
    expect(updated.guesses[0].tiles.every((tile) => tile.status === 'correct')).toBe(true);
  });

  it('rejects invalid custom solution', () => {
    const invalid = gameService.validateCustomSolution('zzzzz');
    expect(invalid.isValid).toBe(false);
    expect(invalid.message).toMatch(/dictionary/i);
  });
});
