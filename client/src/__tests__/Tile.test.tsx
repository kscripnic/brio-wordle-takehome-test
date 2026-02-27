import { render, screen } from '@testing-library/react';
import Tile from '../components/game/Tile';

describe('Tile', () => {
  it('renders tile letter and status classes', () => {
    render(<Tile letter="A" status="correct" active focused />);

    const tile = screen.getByText('A');
    expect(tile).toBeInTheDocument();
    expect(tile).toHaveClass('tile');
    expect(tile).toHaveClass('tile-correct');
    expect(tile).toHaveClass('tile-active');
    expect(tile).toHaveClass('tile-focused');
  });
});
