import type { Request, Response } from 'express';
import { sendWithSession } from '#controller/session-response.js';
import type { UpdateGamePatch } from '#db/types.js';
import { gameService } from '#services/game.service.js';
import { handService } from '#services/hand.service.js';
import { sessionService } from '#services/session.service.js';

const gameController = {
  async createGame(req: Request, res: Response) {
    const telegramId = Number(req.body?.telegramId);
    const result = await gameService.createDraftGame(telegramId);
    await sendWithSession(req, res, 201, result, () =>
      sessionService.getByGameId(result.gameId),
    );
  },

  async startHand(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const { handId, created } = await handService.startHand(gameId);
    await sendWithSession(req, res, created ? 201 : 200, { handId }, () =>
      sessionService.getByGameId(gameId),
    );
  },

  async addGamePlayer(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const startingSeat = Number(req.body?.startingSeat);
    const playerId = Number(req.body?.playerId);
    const result = await gameService.addGamePlayer(
      gameId,
      startingSeat,
      playerId,
    );
    await sendWithSession(req, res, 201, result, () =>
      sessionService.getByGameId(gameId),
    );
  },

  async updateGame(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const body = req.body ?? {};
    const patch: UpdateGamePatch = {};
    if (body.venueId !== undefined) {
      patch.venueId = Number(body.venueId);
    }
    if (body.modeId !== undefined) {
      patch.modeId = Number(body.modeId);
    }
    if (body.isRecorded !== undefined) {
      patch.isRecorded = Boolean(body.isRecorded);
    }
    if (body.deleted !== undefined) {
      patch.deleted = Boolean(body.deleted);
    }
    if (body.finalScoreOnly !== undefined) {
      patch.finalScoreOnly = Boolean(body.finalScoreOnly);
    }
    const result = await gameService.updateGame(gameId, patch);
    await sendWithSession(req, res, 200, result, () =>
      sessionService.getByGameId(gameId),
    );
  },

  async getPlayersByGameId(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const players = await gameService.getPlayers(gameId);
    res.status(200).json(players);
  },

  async getRulesetInfoByGameId(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const ruleset = await gameService.getRuleset(gameId);
    if (ruleset === null) {
      res.sendStatus(204);
      return;
    }
    res.json(ruleset);
  },

  async getFinalScore(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const finalScore = await gameService.getFinalScore(gameId);
    if (finalScore === null) {
      res.sendStatus(204);
      return;
    }
    res.json(finalScore);
  },

  async getPenalties(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const penalties = await gameService.getPenalties(gameId);
    res.json(penalties);
  },

  async getHandCount(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const result = await gameService.getHandCount(gameId);
    res.json(result);
  },

  async getLastCompletedHand(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const hand = await gameService.getLastCompletedHand(gameId);
    if (hand === null) {
      res.sendStatus(204);
      return;
    }
    res.json(hand);
  },

  async getLastHandForNext(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const hand = await gameService.getLastHandForNext(gameId);
    if (hand === null) {
      res.sendStatus(204);
      return;
    }
    res.json(hand);
  },

  async getPlayerTelegramIds(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const ids = await gameService.getPlayerTelegramIds(gameId);
    res.json(ids);
  },

  async getVenueMode(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const venueMode = await gameService.getVenueMode(gameId);
    if (venueMode === null) {
      res.sendStatus(204);
      return;
    }
    res.json(venueMode);
  },

  async getModes(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const modes = await gameService.getModes(gameId);
    res.json(modes);
  },

  async lookupMode(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const name = String(req.query.name ?? '');
    const mode = await gameService.lookupMode(gameId, name);
    res.json(mode);
  },

  async getAvailableRulesets(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const rulesets = await gameService.getAvailableRulesets(gameId);
    res.json(rulesets);
  },

  async updateRuleset(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const result = await gameService.updateRuleset(gameId, req.body);
    res.status(200).json(result);
  },

  async applyRuleset(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const result = await gameService.applyNamedRuleset(gameId, req.body?.name);
    res.status(200).json(result);
  },

  async setPlayerPenalty(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const playerId = Number(req.params.playerId);
    const result = await gameService.setPlayerPenalty(
      gameId,
      playerId,
      req.body?.penalty,
    );
    res.status(200).json(result);
  },

  async setSeatFinalScore(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const seat = Number(req.params.seat);
    const result = await gameService.setSeatFinalScore(
      gameId,
      seat,
      req.body?.score,
    );
    res.status(200).json(result);
  },

  async recomputeFinalPositions(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const result = await gameService.recomputeFinalPositions(gameId);
    res.status(200).json(result);
  },

  async completeGame(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const result = await gameService.completeGame(gameId);
    await sendWithSession(req, res, 200, result, () =>
      sessionService.getByGameId(gameId),
    );
  },

  async deleteLatestHand(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const result = await gameService.deleteLatestHand(gameId);
    await sendWithSession(req, res, 200, result, () =>
      sessionService.getByGameId(gameId),
    );
  },

  async clearSeats(req: Request, res: Response) {
    const gameId = Number(req.params.id);
    const result = await gameService.clearSeats(gameId);
    await sendWithSession(req, res, 200, result, () =>
      sessionService.getByGameId(gameId),
    );
  },
};

export default gameController;
