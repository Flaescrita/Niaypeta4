export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Rodada 1: ordem sorteada aleatoriamente.
 * Rodadas seguintes: o último grupo da rodada anterior vira o primeiro,
 * os demais mantêm a ordem relativa (rotação à direita em 1 posição).
 */
export function nextGroupOrder(previousOrder: string[]): string[] {
  if (previousOrder.length === 0) return [];
  const last = previousOrder[previousOrder.length - 1];
  const rest = previousOrder.slice(0, -1);
  return [last, ...rest];
}

/**
 * Escolhe o próximo jogador de um grupo, sem repetir ninguém até que
 * todos os membros já tenham sido sorteados nesta rodada.
 * Retorna o jogador escolhido e as novas filas (pending/used).
 */
export function pickNextPlayer(
  memberUids: string[],
  pendingPlayers: string[],
  usedPlayers: string[],
): { playerUid: string; pendingPlayers: string[]; usedPlayers: string[] } {
  let pending = pendingPlayers.filter((uid) => memberUids.includes(uid));

  if (pending.length === 0) {
    pending = shuffle(memberUids);
    usedPlayers = [];
  }

  const [playerUid, ...rest] = pending;
  return {
    playerUid,
    pendingPlayers: rest,
    usedPlayers: [...usedPlayers, playerUid],
  };
}

export const TURN_DURATION_MS = 60_000;

/**
 * Sorteia a próxima palavra a partir do saco "fresco" (remaining). Se ele
 * estiver vazio mas houver palavras na pilha de "usadas" (passadas neste
 * turno), essa pilha inteira volta a ser sorteável (vira o novo saco
 * fresco) e uma pilha de usadas nova e vazia começa a se formar a partir
 * daí. Retorna null só quando não sobra nenhuma palavra em lugar nenhum.
 */
export function pickNextWord(
  remainingWordIds: string[],
  passedWordIds: string[],
): { wordId: string; remainingWordIds: string[]; passedWordIds: string[] } | null {
  if (remainingWordIds.length > 0) {
    const wordId = remainingWordIds[Math.floor(Math.random() * remainingWordIds.length)];
    return {
      wordId,
      remainingWordIds: remainingWordIds.filter((id) => id !== wordId),
      passedWordIds,
    };
  }

  if (passedWordIds.length > 0) {
    const wordId = passedWordIds[Math.floor(Math.random() * passedWordIds.length)];
    return {
      wordId,
      remainingWordIds: passedWordIds.filter((id) => id !== wordId),
      passedWordIds: [],
    };
  }

  return null;
}
