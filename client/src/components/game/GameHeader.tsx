import { useState } from 'react';
import { Button, Input, Modal, Popconfirm, Typography } from 'antd';

interface ValidationState {
  status: '' | 'warning' | 'error' | 'success';
  message: string;
}

interface GameHeaderProps {
  onNewGame: (customWord?: string) => Promise<void> | void;
  loading: boolean;
  customSolution: string;
  customSolutionValidation: ValidationState;
  onCustomSolutionChange: (value: string) => void;
}

const GameHeader = ({
  onNewGame,
  loading,
  customSolution,
  customSolutionValidation,
  onCustomSolutionChange,
}: GameHeaderProps) => {
  const [isCustomWordModalOpen, setIsCustomWordModalOpen] = useState(false);

  const handleConfirmNewGame = () => {
    onNewGame();
  };

  const handleOpenCustomWordModal = () => {
    setIsCustomWordModalOpen(true);
  };

  const handleCloseCustomWordModal = () => {
    setIsCustomWordModalOpen(false);
  };

  const handleStartCustomGame = async () => {
    await onNewGame(customSolution);
    setIsCustomWordModalOpen(false);
  };

  const inputStatus = customSolutionValidation.status === 'error' || customSolutionValidation.status === 'warning'
    ? customSolutionValidation.status
    : '';

  return (
    <header className="wordle-header">
      <Typography.Title level={2} className="wordle-title">
        Brio Wordle
      </Typography.Title>
      <div className="header-actions">
        <Button size="large" onClick={handleOpenCustomWordModal} disabled={loading}>
          Custom word
        </Button>
        <Popconfirm
          title="Start a new game?"
          description="Your current progress will be lost."
          okText="Start new"
          cancelText="Cancel"
          onConfirm={handleConfirmNewGame}
          disabled={loading}
        >
          <Button type="primary" size="large" loading={loading}>
            New game
          </Button>
        </Popconfirm>
      </div>
      <Modal
        title="Start game with custom word"
        open={isCustomWordModalOpen}
        onCancel={handleCloseCustomWordModal}
        footer={[
          <Button key="cancel" onClick={handleCloseCustomWordModal}>
            Cancel
          </Button>,
          <Button
            key="start"
            type="primary"
            loading={loading}
            disabled={customSolutionValidation.status !== 'success'}
            onClick={handleStartCustomGame}
          >
            Start custom game
          </Button>,
        ]}
      >
        <div className="custom-word-group">
          <Input
            value={customSolution}
            onChange={(event) => onCustomSolutionChange(event.target.value)}
            maxLength={5}
            placeholder="Custom word (5 letters)"
            className="custom-word-modal-input"
            status={inputStatus}
            disabled={loading}
          />
          <Typography.Text className={`custom-word-feedback custom-word-feedback-${customSolutionValidation.status || 'info'}`}>
            {customSolutionValidation.message}
          </Typography.Text>
        </div>
      </Modal>
    </header>
  );
};

export default GameHeader;
