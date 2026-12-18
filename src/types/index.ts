export type GameMode = 'descricao_facil' | 'descricao_limitada' | 'mimica';

export const GAME_MODE_LABELS: Record<GameMode, string> = {
  descricao_facil: 'Descrição Facilitada',
  descricao_limitada: 'Descrição Limitada',
  mimica: 'Mímica',
};

export const GAME_MODE_RULES: Record<GameMode, string> = {
  descricao_facil:
    'Descreva a palavra como quiser, com quantas palavras precisar. Só não vale falar a palavra em si (ou variações dela).',
  descricao_limitada:
    'Descreva a palavra dizendo no máximo 3 palavras por dica. Não vale falar a palavra em si (ou variações dela).',
  mimica: 'Só vale mímica: gestos, sem falar nada e sem apontar para objetos que denunciem a palavra.',
};

export const ALL_GAME_MODES: GameMode[] = ['descricao_facil', 'descricao_limitada', 'mimica'];

export type RoomStatus = 'lobby' | 'writing' | 'playing' | 'finished';
export type RoomPhase = 'active' | 'roundEnd' | 'gameEnd';

export interface RoomDoc {
  createdAt: unknown;
  hostUid: string;
  status: RoomStatus;
  modes: GameMode[];
  roundIndex: number;
  phase: RoomPhase;
  groupTurnOrder: string[];
  groupTurnPointer: number;
  currentTurn: CurrentTurn | null;
  remainingWordIds: string[];
  /** Pilha de palavras passadas dentro do turno atual do grupo; zera a cada troca de turno. */
  passedWordIds: string[];
  allWordIds: string[];
  totalWordCount: number;
}

export interface CurrentTurn {
  groupId: string;
  playerUid: string;
  playerName: string;
  wordId: string | null;
  wordText: string | null;
  turnEndsAt: number | null;
  startedAt: number;
}

export const INDIVIDUAL_GROUP_PREFIX = 'solo_';

export interface GroupDoc {
  name: string;
  isIndividual: boolean;
  memberUids: string[];
  score: number;
  pendingPlayers: string[];
  usedPlayers: string[];
  createdAt: unknown;
}

export interface UserDoc {
  name: string;
  groupId: string | null;
  hasSubmittedWords: boolean;
  ready: boolean;
  joinOrder: number;
  joinedAt: unknown;
}

export interface WordDoc {
  text: string;
  ownerUid: string;
  guessed: boolean;
}

export interface HallOfFameEntry {
  roomId: string;
  groupName: string;
  isIndividual: boolean;
  memberNames: string[];
  score: number;
  modes: GameMode[];
  finishedAt: unknown;
}
