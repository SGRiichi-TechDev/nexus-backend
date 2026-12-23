import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import handController from '#controller/hand-controller.js';
import { handService } from '#services/hand.service.js';
import { sessionService } from '#services/session.service.js';

vi.mock('#services/hand.service.js', () => ({
  handService: {
    getHandDetails: vi.fn(),
    replaceRiichi: vi.fn(),
    toggleRiichi: vi.fn(),
    toggleTenpai: vi.fn(),
    toggleChombo: vi.fn(),
    applyRiichi: vi.fn(),
    resetRiichi: vi.fn(),
    setHandOutcome: vi.fn(),
    setPlayerOutcome: vi.fn(),
    setDealIn: vi.fn(),
    setHan: vi.fn(),
    setFu: vi.fn(),
    replaceTenpai: vi.fn(),
    setDrawPayments: vi.fn(),
    replaceChombo: vi.fn(),
    applyChombo: vi.fn(),
    applyScoreChanges: vi.fn(),
    confirmHand: vi.fn(),
    createHandWin: vi.fn(),
  },
}));

vi.mock('#services/session.service.js', () => ({
  sessionService: { getByGameId: vi.fn(), getByHandId: vi.fn() },
}));

const mockedService = vi.mocked(handService);
const mockedSession = vi.mocked(sessionService);

const mockResponse = () => {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('handController mid-game mutations', () => {
  it('replaceRiichi returns 200 with handId', async () => {
    mockedService.replaceRiichi.mockResolvedValue({ handId: 4 });

    const req = {
      params: { id: '4' },
      body: { playerIds: [1, 2] },
    } as unknown as Request;
    const res = mockResponse();

    await handController.replaceRiichi(req, res);

    expect(mockedService.replaceRiichi).toHaveBeenCalledWith(4, [1, 2]);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 4 });
  });

  it('applyRiichi returns 200 with handId', async () => {
    mockedService.applyRiichi.mockResolvedValue({ handId: 5 });

    const req = {
      params: { id: '5' },
      body: { playerIds: [3] },
    } as unknown as Request;
    const res = mockResponse();

    await handController.applyRiichi(req, res);

    expect(mockedService.applyRiichi).toHaveBeenCalledWith(5, [3]);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 5 });
  });

  it('resetRiichi returns 200 with handId', async () => {
    mockedService.resetRiichi.mockResolvedValue({ handId: 6 });

    const req = { params: { id: '6' }, body: {} } as unknown as Request;
    const res = mockResponse();

    await handController.resetRiichi(req, res);

    expect(mockedService.resetRiichi).toHaveBeenCalledWith(6);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 6 });
  });

  it('setHandOutcome returns 200 with handId', async () => {
    mockedService.setHandOutcome.mockResolvedValue({ handId: 7 });

    const req = {
      params: { id: '7' },
      body: { outcome: 'Ron' },
    } as unknown as Request;
    const res = mockResponse();

    await handController.setHandOutcome(req, res);

    expect(mockedService.setHandOutcome).toHaveBeenCalledWith(7, 'Ron');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 7 });
  });

  it('setPlayerOutcome returns 200 with handId and playerId', async () => {
    mockedService.setPlayerOutcome.mockResolvedValue({
      handId: 8,
      playerId: 11,
    });

    const req = {
      params: { id: '8', playerId: '11' },
      body: { outcome: 'Tsumo' },
    } as unknown as Request;
    const res = mockResponse();

    await handController.setPlayerOutcome(req, res);

    expect(mockedService.setPlayerOutcome).toHaveBeenCalledWith(8, 11, 'Tsumo');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 8, playerId: 11 });
  });

  it('setDealIn returns 200 with handId and playerId', async () => {
    mockedService.setDealIn.mockResolvedValue({ handId: 9, playerId: 22 });

    const req = {
      params: { id: '9', playerId: '22' },
      body: {},
    } as unknown as Request;
    const res = mockResponse();

    await handController.setDealIn(req, res);

    expect(mockedService.setDealIn).toHaveBeenCalledWith(9, 22);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 9, playerId: 22 });
  });

  it('setHan returns 200 with handId', async () => {
    mockedService.setHan.mockResolvedValue({ handId: 10 });

    const req = {
      params: { id: '10' },
      body: { han: 3 },
    } as unknown as Request;
    const res = mockResponse();

    await handController.setHan(req, res);

    expect(mockedService.setHan).toHaveBeenCalledWith(10, 3);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 10 });
  });

  it('setFu returns 200 with handId', async () => {
    mockedService.setFu.mockResolvedValue({ handId: 12 });

    const req = {
      params: { id: '12' },
      body: { fu: 30 },
    } as unknown as Request;
    const res = mockResponse();

    await handController.setFu(req, res);

    expect(mockedService.setFu).toHaveBeenCalledWith(12, 30);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 12 });
  });

  it('replaceTenpai returns 200', async () => {
    mockedService.replaceTenpai.mockResolvedValue({ handId: 13 });

    const req = {
      params: { id: '13' },
      body: { playerIds: [1] },
    } as unknown as Request;
    const res = mockResponse();

    await handController.replaceTenpai(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ handId: 13 });
  });

  it('setDrawPayments returns 200', async () => {
    mockedService.setDrawPayments.mockResolvedValue({ handId: 14 });

    const req = {
      params: { id: '14' },
      body: { payments: [] },
    } as unknown as Request;
    const res = mockResponse();

    await handController.setDrawPayments(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('applyChombo returns 200', async () => {
    mockedService.applyChombo.mockResolvedValue({ handId: 15 });

    const req = {
      params: { id: '15' },
      body: { playerIds: [2] },
    } as unknown as Request;
    const res = mockResponse();

    await handController.applyChombo(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('applyScoreChanges returns 200', async () => {
    mockedService.applyScoreChanges.mockResolvedValue({ handId: 16 });

    const req = {
      params: { id: '16' },
      body: { updates: [], winnerHandValue: null },
    } as unknown as Request;
    const res = mockResponse();

    await handController.applyScoreChanges(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('confirmHand returns 200', async () => {
    mockedService.confirmHand.mockResolvedValue({ handId: 17 });

    const req = { params: { id: '17' }, body: {} } as unknown as Request;
    const res = mockResponse();

    await handController.confirmHand(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('createHandWin returns 201', async () => {
    mockedService.createHandWin.mockResolvedValue({
      handId: 18,
      winnerPlayerId: 3,
    });

    const req = {
      params: { id: '18' },
      body: { winnerPlayerId: 3 },
    } as unknown as Request;
    const res = mockResponse();

    await handController.createHandWin(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ handId: 18, winnerPlayerId: 3 });
  });
});

describe('include=session on writes', () => {
  it('adds the refreshed session to setHan responses', async () => {
    const session = { gameId: 7, handId: 3, han: 4 } as never;
    mockedService.setHan.mockResolvedValue({ handId: 3 } as never);
    mockedSession.getByHandId.mockResolvedValue(session);

    const req = {
      params: { id: '3' },
      body: { han: 4 },
      query: { include: 'session' },
    } as unknown as Request;
    const res = mockResponse();

    await handController.setHan(req, res);

    expect(mockedSession.getByHandId).toHaveBeenCalledWith(3);
    expect(res.json).toHaveBeenCalledWith({ handId: 3, session });
  });
});

describe('handController flag toggles', () => {
  it.each(['toggleRiichi', 'toggleTenpai', 'toggleChombo'] as const)(
    '%s returns 200 with the updated player list',
    async (method) => {
      const players = [{ playerId: 2, displayName: 'B' } as never];
      mockedService[method].mockResolvedValue(players);

      const req = {
        params: { id: '9' },
        body: { playerId: 2 },
      } as unknown as Request;
      const res = mockResponse();

      await handController[method](req, res);

      expect(mockedService[method]).toHaveBeenCalledWith(9, 2);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(players);
    },
  );
});

describe('handController ?include on han/fu', () => {
  const session = { gameId: 1 };
  const hand = { han: 3 };

  const call = async (action: 'setHan' | 'setFu', include: unknown) => {
    mockedService[action].mockResolvedValue({ handId: 10 });
    mockedService.getHandDetails.mockResolvedValue(hand as never);
    mockedSession.getByHandId.mockResolvedValue(session as never);
    const res = mockResponse();
    await handController[action](
      {
        params: { id: '10' },
        body: { han: 3, fu: 30 },
        query: { include },
      } as unknown as Request,
      res,
    );
    return res;
  };

  it.each(['session,hand', 'session, hand', ['session', 'hand']])(
    'setHan adds the session and hand for include=%s',
    async (include) => {
      const res = await call('setHan', include);
      expect(res.json).toHaveBeenCalledWith({ handId: 10, session, hand });
    },
  );

  it('setHan reads only what was asked for', async () => {
    const res = await call('setHan', 'session');
    expect(res.json).toHaveBeenCalledWith({ handId: 10, session });
    expect(mockedService.getHandDetails).not.toHaveBeenCalled();
  });

  it('setFu adds the hand, and has no session to add', async () => {
    const res = await call('setFu', 'session,hand');
    expect(res.json).toHaveBeenCalledWith({ handId: 10, hand });
    expect(mockedSession.getByHandId).not.toHaveBeenCalled();
  });
});
