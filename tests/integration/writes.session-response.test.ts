import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { api } from './setup/api.js';
import { FIXTURES } from './setup/fixtures.js';

const app = createApp();
const client = api(app);

const SCRATCH_TELEGRAM_ID = 900010;

describe('write endpoints with ?include=session', () => {
  it('returns the refreshed session, and null once the game is gone', async () => {
    const created = await client
      .post('/api/v1/games')
      .send({ telegramId: SCRATCH_TELEGRAM_ID });
    expect(created.status).toBe(201);
    const gameId = created.body.gameId as number;

    // Default response shape is unchanged without the opt-in.
    const plain = await client
      .patch(`/api/v1/games/${gameId}`)
      .send({ isRecorded: false });
    expect(plain.status).toBe(200);
    expect(plain.body).toEqual({ gameId });

    const seat = await client
      .post(`/api/v1/games/${gameId}/players`)
      .query({ include: 'session' })
      .send({ startingSeat: 1, playerId: FIXTURES.players[0].playerId });
    expect(seat.status).toBe(201);
    expect(seat.body.session.gameId).toBe(gameId);
    expect(
      seat.body.session.players.map((p: { playerId: number }) => p.playerId),
    ).toEqual([FIXTURES.players[0].playerId]);

    const updated = await client
      .patch(`/api/v1/games/${gameId}`)
      .query({ include: 'session' })
      .send({ isRecorded: true });
    expect(updated.status).toBe(200);
    expect(updated.body.gameId).toBe(gameId);
    expect(updated.body.session).toMatchObject({
      gameId,
      isRecorded: true,
      handId: null,
      isRecordingMultipleRon: false,
    });
    expect(updated.body.session.players[0].displayName).toBe('IT Alice');

    const hand = await client
      .post(`/api/v1/games/${gameId}/hands`)
      .query({ include: 'session' });
    expect(hand.status).toBe(201);
    expect(hand.body.session.handId).toBe(hand.body.handId);

    const outcome = await client
      .patch(`/api/v1/hands/${hand.body.handId}/outcome`)
      .query({ include: 'session' })
      .send({ outcome: 'Draw' });
    expect(outcome.body.session.gameId).toBe(gameId);
    expect(outcome.body.session.handOutcome).toBe('Draw');

    // han/fu can also return the hand, in the same shape as GET /hands/:id.
    const handPath = `/api/v1/hands/${hand.body.handId}`;
    for (const field of ['han', 'fu'] as const) {
      const rejected = await client
        .patch(`${handPath}/${field}`)
        .query({ include: 'hand' })
        .send({ [field]: 3 });
      expect(rejected.status).toBe(400);
      expect(rejected.body).toEqual({
        error: `Set the hand winner before setting ${field}`,
      });
    }
    const untouched = await client.get(handPath);
    expect(untouched.body).toMatchObject({ han: null, fu: null });

    const winner = await client
      .patch(`${handPath}/players/${FIXTURES.players[0].playerId}`)
      .send({ outcome: 'Tsumo' });
    expect(winner.status).toBe(200);

    const han = await client
      .patch(`${handPath}/han`)
      .query({ include: 'session,hand' })
      .send({ han: 3 });
    expect(han.status).toBe(200);
    expect(han.body.session.han).toBe(3);
    expect(han.body.hand.han).toBe(3);

    const fu = await client
      .patch(`${handPath}/fu`)
      .query({ include: 'hand' })
      .send({ fu: 30 });
    expect(fu.status).toBe(200);
    const read = await client.get(handPath);
    expect(fu.body).toEqual({ handId: hand.body.handId, hand: read.body });

    const removed = await client
      .patch(`/api/v1/games/${gameId}`)
      .query({ include: 'session' })
      .send({ deleted: true });
    expect(removed.status).toBe(200);
    expect(removed.body.session).toBeNull();
  });
});
