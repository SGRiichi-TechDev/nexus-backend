import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { api } from './setup/api.js';
import { FIXTURES } from './setup/fixtures.js';

const app = createApp();
const client = api(app);

const SCRATCH_TELEGRAM_ID = 900010;

const createGame = async (seatCount = 4): Promise<number> => {
  const res = await client
    .post('/api/v1/games')
    .send({ telegramId: SCRATCH_TELEGRAM_ID });
  expect(res.status).toBe(201);
  const gameId = res.body.gameId as number;
  for (let seat = 1; seat <= seatCount; seat++) {
    const seatRes = await client.post(`/api/v1/games/${gameId}/players`).send({
      startingSeat: seat,
      playerId: FIXTURES.players[seat - 1]?.playerId,
    });
    expect(seatRes.status).toBe(201);
  }
  return gameId;
};

const startHand = (gameId: number) =>
  client.post(`/api/v1/games/${gameId}/hands?include=session`);

const handNum = async (handId: number): Promise<number> => {
  const res = await client.get(`/api/v1/hands/${handId}`);
  return res.body.handNum as number;
};

describe('POST /games/:id/hands', () => {
  it('returns 404 for an unknown game', async () => {
    const res = await startHand(99_999_999);
    expect(res.status).toBe(404);
  });

  it('returns 400 for a game with no seated players', async () => {
    const res = await startHand(await createGame(0));
    expect(res.status).toBe(400);
  });

  it('returns 400 for a deleted game', async () => {
    const gameId = await createGame();
    await client.patch(`/api/v1/games/${gameId}`).send({ deleted: true });

    const res = await startHand(gameId);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/deleted/);
  });

  it('returns 400 for a completed game', async () => {
    const gameId = await createGame();
    const handId = (await startHand(gameId)).body.handId as number;
    await client.post(`/api/v1/hands/${handId}/confirm`);
    const done = await client.post(`/api/v1/games/${gameId}/complete`);
    expect(done.status).toBe(200);

    const res = await startHand(gameId);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/completed/);
  });

  it('creates East 1, then returns it while it is unfinished', async () => {
    const gameId = await createGame();

    const first = await startHand(gameId);
    expect(first.status).toBe(201);
    expect(first.body.session.handId).toBe(first.body.handId);

    const again = await startHand(gameId);
    expect(again.status).toBe(200);
    expect(again.body.handId).toBe(first.body.handId);

    const details = await client.get(`/api/v1/hands/${first.body.handId}`);
    expect(details.body).toMatchObject({
      handNum: 1,
      wind: 'E',
      roundNum: 1,
      honba: 0,
      nextHand: null,
    });
  });

  it('creates the next hand with scores, pot and dealer carried over', async () => {
    const gameId = await createGame();
    const first = await startHand(gameId);
    const handId = first.body.handId as number;
    const [, south] = FIXTURES.players;

    await client
      .post(`/api/v1/hands/${handId}/riichi/toggle`)
      .send({ playerId: south.playerId });
    await client
      .patch(`/api/v1/hands/${handId}/outcome`)
      .send({ outcome: 'Draw' });
    await client.post(`/api/v1/hands/${handId}/confirm`);

    const previous = await client.get(`/api/v1/hands/${handId}`);
    // Draw with a noten dealer: the seat rotates and a honba is added.
    expect(previous.body.nextHand).toEqual({
      wind: 'E',
      roundNum: 2,
      honba: 1,
    });

    const next = await startHand(gameId);
    expect(next.status).toBe(201);
    expect(next.body.handId).not.toBe(handId);

    const details = await client.get(`/api/v1/hands/${next.body.handId}`);
    expect(details.body).toMatchObject({
      handNum: 2,
      ...previous.body.nextHand,
      riichiDeposits: previous.body.riichiDeposits,
    });
    const rows = details.body.individualResult as Array<{
      displayName: string;
      dealer: boolean;
      endScore: number;
    }>;
    expect(rows.map((r) => r.endScore)).toEqual(
      previous.body.individualResult.map(
        (r: { endScore: number }) => r.endScore,
      ),
    );
    expect(rows.filter((r) => r.dealer).map((r) => r.displayName)).toEqual([
      south.displayName,
    ]);
  });

  it('returns nextHand from save', async () => {
    const gameId = await createGame();
    const handId = (await startHand(gameId)).body.handId as number;
    await client
      .patch(`/api/v1/hands/${handId}/outcome`)
      .send({ outcome: 'Chombo' });

    const res = await client.post(`/api/v1/hands/${handId}/save`);

    expect(res.status).toBe(200);
    expect(res.body.nextHand).toEqual({ wind: 'E', roundNum: 1, honba: 0 });
    expect(res.body).not.toHaveProperty('lastForNext');
  });

  it('creates one hand for simultaneous first-hand requests', async () => {
    const gameId = await createGame();

    const responses = await Promise.all([startHand(gameId), startHand(gameId)]);

    expect(responses.map((r) => r.status).sort()).toEqual([200, 201]);
    expect(responses[0]?.body.handId).toBe(responses[1]?.body.handId);
    expect(await handNum(responses[0]?.body.handId)).toBe(1);
  });

  it('creates one hand for simultaneous next-hand requests', async () => {
    const gameId = await createGame();
    const handId = (await startHand(gameId)).body.handId as number;
    await client.post(`/api/v1/hands/${handId}/confirm`);

    const responses = await Promise.all([startHand(gameId), startHand(gameId)]);

    expect(responses.map((r) => r.status).sort()).toEqual([200, 201]);
    expect(responses[0]?.body.handId).toBe(responses[1]?.body.handId);
    expect(await handNum(responses[0]?.body.handId)).toBe(2);
  });
});
