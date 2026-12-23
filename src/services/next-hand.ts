import type { IndividualOutcome, NextHandDto, Wind } from '#db/types.js';
import type { handOutcomeEnum } from '#drizzle/schema.js';

export type FinishedHand = NextHandDto & {
  handOutcome: (typeof handOutcomeEnum.enumValues)[number] | null;
  dealerOutcome: IndividualOutcome | null;
  dealerTenpai: boolean;
};

const NEXT_WIND: Record<Wind, Wind> = { E: 'S', S: 'W', W: 'N', N: 'E' };

/** Whether the dealer keeps the seat (a chombo replays the hand instead). */
const isRenchan = (hand: FinishedHand): boolean => {
  switch (hand.handOutcome) {
    case 'Ron':
      return hand.dealerOutcome === 'Ron';
    case 'Tsumo':
      return hand.dealerOutcome === 'Tsumo';
    case 'Draw':
    case 'Nagashi Mangan':
      return hand.dealerTenpai;
    default:
      return true;
  }
};

/** Wind, round and honba of the hand that follows a finished one. */
export const getNextHand = (hand: FinishedHand): NextHandDto => {
  const { wind, roundNum, honba, handOutcome } = hand;
  if (handOutcome === 'Chombo') {
    return { wind, roundNum, honba };
  }
  if (isRenchan(hand)) {
    return { wind, roundNum, honba: honba + 1 };
  }
  return {
    wind: roundNum === 4 ? NEXT_WIND[wind] : wind,
    roundNum: roundNum === 4 ? 1 : roundNum + 1,
    honba: handOutcome === 'Draw' ? honba + 1 : 0,
  };
};
