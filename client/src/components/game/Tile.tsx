import { TILE_STATUS } from '../../constants/game';
import type { Tile as TileType } from '../../types/game';

type TileProps = Pick<TileType, 'letter' | 'status' | 'active' | 'focused'>;

const Tile = ({ letter, status, active, focused }: TileProps) => {
  const statusClassName = status === TILE_STATUS.EMPTY ? 'tile-empty' : `tile-${status}`;

  return (
    <div className={`tile ${statusClassName} ${active ? 'tile-active' : ''} ${focused ? 'tile-focused' : ''}`}>
      {letter}
    </div>
  );
};

export default Tile;
