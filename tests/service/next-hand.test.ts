import { describe, expect, it } from 'vitest';
import { type FinishedHand, getNextHand } from '#services/next-hand.js';

const hand = (overrides: Partial<FinishedHand>): FinishedHand => ({
  wind: 'E',
  roundNum: 2,
  honba: 1,
  handOutcome: 'Ron',
  dealerOutcome: null,
  dealerTenpai: false,
  ...overrides,
});

const repeat = { wind: 'E', roundNum: 2, honba: 2 };
const rotate = { wind: 'E', roundNum: 3, honba: 0 };

describe('getNextHand', () => {
  it.each([
    ['dealer ron', { handOutcome: 'Ron', dealerOutcome: 'Ron' }, repeat],
    ['dealer tsumo', { handOutcome: 'Tsumo', dealerOutcome: 'Tsumo' }, repeat],
    ['non-dealer ron', { handOutcome: 'Ron' }, rotate],
    ['non-dealer tsumo', { handOutcome: 'Tsumo' }, rotate],
    [
      'draw, dealer tenpai',
      { handOutcome: 'Draw', dealerTenpai: true },
      repeat,
    ],
    [
      'draw, dealer noten',
      { handOutcome: 'Draw' },
      { wind: 'E', roundNum: 3, honba: 2 },
    ],
    [
      'nagashi mangan, dealer tenpai',
      { handOutcome: 'Nagashi Mangan', dealerTenpai: true },
      repeat,
    ],
    ['nagashi mangan, dealer noten', { handOutcome: 'Nagashi Mangan' }, rotate],
    ['mid game draw', { handOutcome: 'Mid Game Draw' }, repeat],
    ['chombo', { handOutcome: 'Chombo' }, { wind: 'E', roundNum: 2, honba: 1 }],
  ] as const)('%s', (_name, overrides, expected) => {
    expect(getNextHand(hand(overrides))).toEqual(expected);
  });

  it.each([
    ['E', 'S'],
    ['S', 'W'],
    ['W', 'N'],
    ['N', 'E'],
  ] as const)('moves from %s 4 to %s 1', (wind, next) => {
    expect(getNextHand(hand({ wind, roundNum: 4 }))).toEqual({
      wind: next,
      roundNum: 1,
      honba: 0,
    });
  });
});
