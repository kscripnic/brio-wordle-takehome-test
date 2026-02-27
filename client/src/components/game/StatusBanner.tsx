import { Alert } from 'antd';
import { GAME_STATUS } from '../../constants/game';
import type { GameState } from '../../types/game';

interface StatusBannerProps {
  game: GameState | null;
  message: string;
}

const StatusBanner = ({ game, message }: StatusBannerProps) => {
  const type = game?.status === GAME_STATUS.WON
    ? 'success'
    : game?.status === GAME_STATUS.LOST
      ? 'error'
      : 'info';

  return (
    <Alert
      className="status-banner"
      message={message}
      showIcon
      type={type}
    />
  );
};

export default StatusBanner;
