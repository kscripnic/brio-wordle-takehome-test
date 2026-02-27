import { Button } from 'antd';
import { KEYBOARD_LAYOUT, TILE_STATUS } from '../../constants/game';
import type { TileStatus } from '../../types/game';

interface VirtualKeyboardProps {
  keyboardState: Record<string, TileStatus>;
  disabled: boolean;
  onKeyPress: (key: string) => void;
}

const getKeyClass = (keyboard: Record<string, TileStatus> | undefined, key: string): string => {
  if (key === 'enter' || key === 'backspace') {
    return 'keyboard-key keyboard-key-action';
  }

  const status = keyboard?.[key] || TILE_STATUS.EMPTY;
  if (status === TILE_STATUS.EMPTY) {
    return 'keyboard-key';
  }

  return `keyboard-key keyboard-key-${status}`;
};

const keyLabel = (key: string): string => {
  if (key === 'enter') {
    return 'Enter';
  }

  if (key === 'backspace') {
    return 'Del';
  }

  return key.toUpperCase();
};

const VirtualKeyboard = ({ keyboardState, disabled, onKeyPress }: VirtualKeyboardProps) => {
  return (
    <section className="keyboard-wrapper" aria-label="Virtual keyboard">
      {KEYBOARD_LAYOUT.map((row, rowIndex) => (
        <div className="keyboard-row" key={`kb-row-${rowIndex}`}>
          {row.map((key) => (
            <Button
              key={key}
              size="large"
              className={getKeyClass(keyboardState, key)}
              disabled={disabled}
              onClick={() => onKeyPress(key)}
            >
              {keyLabel(key)}
            </Button>
          ))}
        </div>
      ))}
    </section>
  );
};

export default VirtualKeyboard;
