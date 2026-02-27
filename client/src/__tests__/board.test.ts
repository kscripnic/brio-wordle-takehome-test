import { buildBoardRows } from '../utils/board';

describe('buildBoardRows', () => {
  it('builds board with current guess row and focused tile', () => {
    const rows = buildBoardRows({
      guesses: [],
      currentGuess: 're',
      maxAttempts: 6,
      wordLength: 5,
    });

    expect(rows).toHaveLength(6);
    expect(rows[0][0]).toMatchObject({ letter: 'R', active: true, focused: false });
    expect(rows[0][1]).toMatchObject({ letter: 'E', active: true, focused: false });
    expect(rows[0][2]).toMatchObject({ letter: '', active: false, focused: true });
  });

  it('adds completed guesses and keeps empty trailing rows', () => {
    const rows = buildBoardRows({
      guesses: [
        {
          word: 'react',
          tiles: [
            { letter: 'r', status: 'correct' },
            { letter: 'e', status: 'present' },
            { letter: 'a', status: 'absent' },
            { letter: 'c', status: 'correct' },
            { letter: 't', status: 'absent' },
          ],
        },
      ],
      currentGuess: '',
      maxAttempts: 6,
      wordLength: 5,
    });

    expect(rows[0][0]).toMatchObject({ letter: 'R', status: 'correct' });
    expect(rows[1][0]).toMatchObject({ letter: '', status: 'empty' });
    expect(rows[5][4]).toMatchObject({ letter: '', status: 'empty' });
  });
});
