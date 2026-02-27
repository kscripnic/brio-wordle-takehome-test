import { Router } from 'express';
import gameController from '../controllers/gameController';

const router = Router();

router.post('/games', gameController.createGame);
router.get('/games/:gameId', gameController.getGameState);
router.post('/games/:gameId/guesses', gameController.submitGuess);
router.post('/games/:gameId/restart', gameController.restartGame);
router.get('/words/validate', gameController.validateCustomSolution);

export default router;
