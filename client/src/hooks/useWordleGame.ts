import { useCallback, useEffect, useMemo, useState } from 'react';
import { message } from 'antd';
import { createGame, restartGame, submitGuess, validateCustomWord } from '../api/gameApi';
import { GAME_STATUS } from '../constants/game';
import type { GameState } from '../types/game';

interface ValidationState {
  status: '' | 'warning' | 'error' | 'success';
  message: string;
}

interface UseWordleGameResult {
  game: GameState | null;
  currentGuess: string;
  customSolution: string;
  customSolutionValidation: ValidationState;
  loading: boolean;
  submitting: boolean;
  statusMessage: string;
  isGameFinished: boolean;
  pushLetter: (letter: string) => void;
  popLetter: () => void;
  sendGuess: () => Promise<void>;
  resetGame: (nextCustomSolution?: string) => Promise<void>;
  setCustomSolution: (value: string) => void;
}

const DEFAULT_VALIDATION: ValidationState = {
  status: '',
  message: 'Optional. Enter a 5-letter dictionary word.',
};

const useWordleGame = (): UseWordleGameResult => {
  const [game, setGame] = useState<GameState | null>(null);
  const [currentGuess, setCurrentGuess] = useState('');
  const [customSolution, setCustomSolution] = useState('');
  const [customSolutionValidation, setCustomSolutionValidation] = useState<ValidationState>(DEFAULT_VALIDATION);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const statusMessage = useMemo(() => {
    if (!game) {
      return 'Loading game...';
    }

    if (game.status === GAME_STATUS.WON) {
      return `Great job! You solved it in ${game.guesses.length} attempt(s).`;
    }

    if (game.status === GAME_STATUS.LOST) {
      return `Game over. The word was ${game.solution?.toUpperCase()}.`;
    }

    return `Attempts left: ${game.attemptsLeft}`;
  }, [game]);

  const initializeGame = useCallback(async () => {
    try {
      setLoading(true);
      const nextGame = await createGame();
      setGame(nextGame);
      setCurrentGuess('');
    } catch (error) {
      const err = error as Error;
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  const pushLetter = useCallback((letter: string) => {
    setCurrentGuess((previous) => {
      if (!game || previous.length >= game.wordLength || game.status !== GAME_STATUS.IN_PROGRESS) {
        return previous;
      }
      return `${previous}${letter.toLowerCase()}`;
    });
  }, [game]);

  const popLetter = useCallback(() => {
    setCurrentGuess((previous) => previous.slice(0, -1));
  }, []);

  const updateCustomSolution = useCallback((value: string) => {
    const normalized = value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5);
    setCustomSolution(normalized);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const validate = async () => {
      if (!customSolution) {
        setCustomSolutionValidation(DEFAULT_VALIDATION);
        return;
      }

      if (customSolution.length < 5) {
        setCustomSolutionValidation({
          status: 'warning',
          message: 'Custom word must have 5 letters.',
        });
        return;
      }

      try {
        const result = await validateCustomWord(customSolution);
        if (cancelled) {
          return;
        }

        setCustomSolutionValidation({
          status: result.isValid ? 'success' : 'error',
          message: result.message,
        });
      } catch (error) {
        if (!cancelled) {
          const err = error as Error;
          setCustomSolutionValidation({
            status: 'error',
            message: err.message || 'Could not validate custom word.',
          });
        }
      }
    };

    validate();

    return () => {
      cancelled = true;
    };
  }, [customSolution]);

  const sendGuess = useCallback(async () => {
    if (!game || game.status !== GAME_STATUS.IN_PROGRESS || submitting) {
      return;
    }

    if (currentGuess.length !== game.wordLength) {
      message.warning(`Type ${game.wordLength} letters before submitting.`);
      return;
    }

    try {
      setSubmitting(true);
      const updatedGame = await submitGuess(game.id, currentGuess);
      setGame(updatedGame);
      setCurrentGuess('');
    } catch (error) {
      const err = error as Error;
      message.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }, [currentGuess, game, submitting]);

  const resetGame = useCallback(async (nextCustomSolution?: string) => {
    if (!game) {
      return;
    }

    try {
      setLoading(true);
      const solution = (nextCustomSolution ?? customSolution).trim().toLowerCase();
      const freshGame = await restartGame(game.id, solution || undefined);
      setGame(freshGame);
      setCurrentGuess('');
      setCustomSolution('');
      setCustomSolutionValidation(DEFAULT_VALIDATION);
      message.success('New game started.');
    } catch (error) {
      const err = error as Error;
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [customSolution, game]);

  const isGameFinished = Boolean(game && game.status !== GAME_STATUS.IN_PROGRESS);

  return {
    game,
    currentGuess,
    customSolution,
    customSolutionValidation,
    loading,
    submitting,
    statusMessage,
    isGameFinished,
    pushLetter,
    popLetter,
    sendGuess,
    resetGame,
    setCustomSolution: updateCustomSolution,
  };
};

export default useWordleGame;
