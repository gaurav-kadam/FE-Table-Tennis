import type { MatchType, PlayerSlot, ServingState } from './match.type';

const OTHER_SINGLES_PLAYER: Record<'PLAYER1' | 'PLAYER2', 'PLAYER1' | 'PLAYER2'> = {
  PLAYER1: 'PLAYER2',
  PLAYER2: 'PLAYER1',
};
const PARTNER: Record<PlayerSlot, PlayerSlot> = {
  PLAYER1: 'PLAYER2', PLAYER2: 'PLAYER1', PLAYER3: 'PLAYER4', PLAYER4: 'PLAYER3',
};
const SIDE: Record<PlayerSlot, 1 | 2> = {
  PLAYER1: 1,
  PLAYER2: 1,
  PLAYER3: 2,
  PLAYER4: 2,
};

export function createInitialServingState(
  matchType: MatchType,
  firstServer: PlayerSlot,
  firstReceiver: PlayerSlot,
): ServingState {
  let serviceOrder: PlayerSlot[];
  let receivingOrder: PlayerSlot[];

  if (matchType === 'SINGLES') {
    if (!['PLAYER1', 'PLAYER2'].includes(firstServer) || !['PLAYER1', 'PLAYER2'].includes(firstReceiver) || firstServer === firstReceiver) {
      throw new Error('Singles server and receiver must be different participants in the match.');
    }
    const server = firstServer as 'PLAYER1' | 'PLAYER2';
    const receiver = firstReceiver as 'PLAYER1' | 'PLAYER2';
    serviceOrder = [server, OTHER_SINGLES_PLAYER[server]];
    receivingOrder = [receiver, OTHER_SINGLES_PLAYER[receiver]];
  } else {
    if (!isReceiverOnOpposingSide(matchType, firstServer, firstReceiver)) {
      throw new Error('The first receiver must be on the opposing side.');
    }
    serviceOrder = [firstServer, firstReceiver, PARTNER[firstServer], PARTNER[firstReceiver]];
    receivingOrder = [firstReceiver, PARTNER[firstServer], PARTNER[firstReceiver], firstServer];
  }

  const currentGame = {
    game_number: 1,
    first_server: firstServer,
    first_receiver: firstReceiver,
    service_order: serviceOrder,
    receiving_order: receivingOrder,
    current_server: firstServer,
    current_receiver: firstReceiver,
    ends: { SIDE_1: 'END_A' as const, SIDE_2: 'END_B' as const },
    ends_changed_this_game: false,
    deciding_game_receiving_order_changed: false,
  };

  return {
    version: 1,
    match_type: matchType,
    initial_order: {
      first_server: firstServer,
      first_receiver: firstReceiver,
      service_order: serviceOrder,
      receiving_order: receivingOrder,
    },
    current_game: currentGame,
    expedite_active: false,
  };
}

export function isReceiverOnOpposingSide(matchType: MatchType, server: PlayerSlot, receiver: PlayerSlot): boolean {
  if (matchType === 'SINGLES') return server !== receiver;
  return SIDE[server] !== SIDE[receiver];
}
