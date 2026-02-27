import type { GameEntity } from '../types/game';

const games = new Map<string, GameEntity>();

export const saveGame = (game: GameEntity): GameEntity => {
  games.set(game.id, game);
  return game;
};

export const findGameById = (id: string): GameEntity | undefined => games.get(id);

export const deleteGame = (id: string): boolean => games.delete(id);

export const clearGames = (): void => {
  games.clear();
};
