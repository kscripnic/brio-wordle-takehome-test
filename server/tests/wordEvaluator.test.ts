import { describe, expect, it } from 'vitest';
import { evaluateGuess } from '../utils/wordEvaluator';

describe('evaluateGuess', () => {
  it('marks all letters as correct for exact match', () => {
    const result = evaluateGuess('react', 'react');
    expect(result.map((tile) => tile.status)).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ]);
  });

  it('handles repeated letters with correct Wordle priority', () => {
    const result = evaluateGuess('allee', 'apple');
    expect(result).toEqual([
      { letter: 'a', status: 'correct' },
      { letter: 'l', status: 'present' },
      { letter: 'l', status: 'absent' },
      { letter: 'e', status: 'absent' },
      { letter: 'e', status: 'correct' },
    ]);
  });
});
