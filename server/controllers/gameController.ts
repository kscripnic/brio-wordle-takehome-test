import type { NextFunction, Request, Response } from 'express';
import gameService from '../services/gameService';

const createGame = (req: Request, res: Response, next: NextFunction): Response | void => {
  try {
    const game = gameService.createGame(req.body?.solution as string | undefined);
    return res.status(201).json(game);
  } catch (error) {
    return next(error);
  }
};

const getGameState = (req: Request, res: Response, next: NextFunction): Response | void => {
  try {
    const game = gameService.getGameState(String(req.params.gameId));
    return res.status(200).json(game);
  } catch (error) {
    return next(error);
  }
};

const submitGuess = (req: Request, res: Response, next: NextFunction): Response | void => {
  try {
    const game = gameService.submitGuess(String(req.params.gameId), req.body?.guess);
    return res.status(200).json(game);
  } catch (error) {
    return next(error);
  }
};

const restartGame = (req: Request, res: Response, next: NextFunction): Response | void => {
  try {
    const game = gameService.restartGame(String(req.params.gameId), req.body?.solution as string | undefined);
    return res.status(200).json(game);
  } catch (error) {
    return next(error);
  }
};

const validateCustomSolution = (req: Request, res: Response, next: NextFunction): Response | void => {
  try {
    const validation = gameService.validateCustomSolution(req.query.word as string | undefined);
    return res.status(200).json(validation);
  } catch (error) {
    return next(error);
  }
};

export default {
  createGame,
  getGameState,
  submitGuess,
  restartGame,
  validateCustomSolution,
};
