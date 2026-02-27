import { useEffect, useMemo } from 'react';
import { ConfigProvider, Layout, Spin, theme } from 'antd';
import './App.css';
import GameHeader from './components/game/GameHeader';
import GameBoard from './components/game/GameBoard';
import StatusBanner from './components/game/StatusBanner';
import VirtualKeyboard from './components/game/VirtualKeyboard';
import useWordleGame from './hooks/useWordleGame';
import { GAME_STATUS } from './constants/game';
import { buildBoardRows } from './utils/board';

function App() {
  const {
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
    setCustomSolution,
  } = useWordleGame();

  const boardRows = useMemo(() => {
    if (!game) {
      return [];
    }

    return buildBoardRows({
      guesses: game.guesses,
      currentGuess,
      maxAttempts: game.maxAttempts,
      wordLength: game.wordLength,
    });
  }, [currentGuess, game]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!game || game.status !== GAME_STATUS.IN_PROGRESS || loading || submitting) {
        return;
      }

      const target = event.target;
      const isTypingElement = target instanceof HTMLElement
        && (target.tagName === 'INPUT'
          || target.tagName === 'TEXTAREA'
          || target.tagName === 'SELECT'
          || target.isContentEditable);

      if (isTypingElement) {
        return;
      }

      const key = event.key.toLowerCase();

      if (/^[a-z]$/.test(key)) {
        pushLetter(key);
      } else if (key === 'enter') {
        void sendGuess();
      } else if (key === 'backspace') {
        popLetter();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game, loading, popLetter, pushLetter, sendGuess, submitting]);

  const handleVirtualKeyPress = (key: string) => {
    if (key === 'enter') {
      void sendGuess();
      return;
    }

    if (key === 'backspace') {
      popLetter();
      return;
    }

    pushLetter(key);
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#0e7490',
          borderRadius: 10,
          fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif",
        },
      }}
    >
      <Layout className="app-layout">
        <main className="app-main">
          <GameHeader
            onNewGame={resetGame}
            loading={loading || submitting}
            customSolution={customSolution}
            customSolutionValidation={customSolutionValidation}
            onCustomSolutionChange={setCustomSolution}
          />

          {loading || !game ? (
            <div className="loading-state">
              <Spin size="large" />
            </div>
          ) : (
            <>
              <StatusBanner game={game} message={statusMessage} />
              <GameBoard rows={boardRows} />
              <VirtualKeyboard
                keyboardState={game.keyboard}
                disabled={isGameFinished || loading || submitting}
                onKeyPress={handleVirtualKeyPress}
              />
            </>
          )}
        </main>
      </Layout>
    </ConfigProvider>
  );
}

export default App;
