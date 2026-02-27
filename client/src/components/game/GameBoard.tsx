import type { Tile as TileType } from '../../types/game';
import Tile from './Tile';

interface GameBoardProps {
  rows: TileType[][];
}

const GameBoard = ({ rows }: GameBoardProps) => {
  return (
    <section className="board-wrapper" aria-label="Wordle board">
      {rows.map((row, rowIndex) => (
        <div className="board-row" key={`row-${rowIndex}`}>
          {row.map((tile, tileIndex) => (
            <Tile
              key={`tile-${rowIndex}-${tileIndex}`}
              letter={tile.letter}
              status={tile.status}
              active={tile.active}
              focused={tile.focused}
            />
          ))}
        </div>
      ))}
    </section>
  );
};

export default GameBoard;
