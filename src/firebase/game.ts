import { doc, getDoc, getDocs, runTransaction, writeBatch } from 'firebase/firestore';
import { db } from './config';
import { roomRef, usersCol, userRef } from './rooms';
import { groupsCol, groupRef } from './groups';
import { wordsCol } from './words';
import { hallOfFameCol } from './hallOfFame';
import { nextGroupOrder, pickNextPlayer, pickNextWord, shuffle, TURN_DURATION_MS } from '../lib/gameLogic';
import type { CurrentTurn, GroupDoc, RoomDoc, UserDoc, WordDoc } from '../types';

/**
 * Dispara a primeira rodada assim que todo mundo salvou suas 5 palavras.
 * Já deixa o primeiro turno "armado" (jogador sorteado, palavra ainda não).
 */
export async function startFirstRound(roomId: string): Promise<void> {
  const [groupsSnap, wordsSnap] = await Promise.all([
    getDocs(groupsCol(roomId)),
    getDocs(wordsCol(roomId)),
  ]);
  const groupIds = groupsSnap.docs.map((d) => d.id);
  const wordIds = wordsSnap.docs.map((d) => d.id);

  await runTransaction(db, async (tx) => {
    const rRef = roomRef(roomId);
    const roomSnap = await tx.get(rRef);
    if (!roomSnap.exists()) return;
    const room = roomSnap.data() as RoomDoc;
    if (room.status !== 'writing') return;

    const order = shuffle(groupIds);
    const firstGroupId = order[0];
    const firstGroupSnap = await tx.get(groupRef(roomId, firstGroupId));
    const firstGroup = firstGroupSnap.data() as GroupDoc;
    const { playerUid, pendingPlayers, usedPlayers } = pickNextPlayer(firstGroup.memberUids, [], []);
    const playerUserSnap = await tx.get(userRef(roomId, playerUid));
    const playerName = playerUserSnap.exists() ? (playerUserSnap.data() as UserDoc).name : '???';

    // --- todas as leituras terminaram; a partir daqui só escritas ---
    const currentTurn: CurrentTurn = {
      groupId: firstGroupId,
      playerUid,
      playerName,
      wordId: null,
      wordText: null,
      turnEndsAt: null,
      startedAt: Date.now(),
    };

    tx.update(rRef, {
      status: 'playing',
      roundIndex: 0,
      phase: 'active',
      groupTurnOrder: order,
      groupTurnPointer: 0,
      currentTurn,
      remainingWordIds: wordIds,
      passedWordIds: [],
      allWordIds: wordIds,
    });
    tx.update(groupRef(roomId, firstGroupId), { pendingPlayers, usedPlayers });
    for (const groupId of groupIds) {
      if (groupId === firstGroupId) continue;
      tx.update(groupRef(roomId, groupId), { pendingPlayers: [], usedPlayers: [] });
    }
  });
}

/** O jogador sorteado clica em "Sortear Palavra": revela a palavra e liga o cronômetro de 1min. */
export async function drawWord(roomId: string, uid: string): Promise<void> {
  await runTransaction(db, async (tx) => {
    const rRef = roomRef(roomId);
    const roomSnap = await tx.get(rRef);
    if (!roomSnap.exists()) return;
    const room = roomSnap.data() as RoomDoc;
    const turn = room.currentTurn;
    if (!turn || turn.wordId !== null || turn.playerUid !== uid) return;

    const picked = pickNextWord(room.remainingWordIds, room.passedWordIds);
    if (!picked) return;

    const wordSnap = await tx.get(doc(wordsCol(roomId), picked.wordId));
    const wordText = wordSnap.exists() ? (wordSnap.data() as WordDoc).text : '';

    // --- leituras terminadas ---
    tx.update(rRef, {
      currentTurn: { ...turn, wordId: picked.wordId, wordText, turnEndsAt: Date.now() + TURN_DURATION_MS },
      remainingWordIds: picked.remainingWordIds,
      passedWordIds: picked.passedWordIds,
    });
  });
}

/** Marca a palavra atual como acertada: soma ponto e sorteia a próxima (ou fecha a rodada). */
export async function markCorrect(roomId: string): Promise<void> {
  await runTransaction(db, async (tx) => {
    const rRef = roomRef(roomId);
    const roomSnap = await tx.get(rRef);
    if (!roomSnap.exists()) return;
    const room = roomSnap.data() as RoomDoc;
    const turn = room.currentTurn;
    if (!turn || !turn.wordId) return;

    const gRef = groupRef(roomId, turn.groupId);
    const groupSnap = await tx.get(gRef);
    if (!groupSnap.exists()) return;
    const group = groupSnap.data() as GroupDoc;

    const roundEnds = room.remainingWordIds.length === 0 && room.passedWordIds.length === 0;
    const picked = roundEnds ? null : pickNextWord(room.remainingWordIds, room.passedWordIds);
    let nextWordText = '';
    if (picked) {
      const nextWordSnap = await tx.get(doc(wordsCol(roomId), picked.wordId));
      nextWordText = nextWordSnap.exists() ? (nextWordSnap.data() as WordDoc).text : '';
    }

    // --- leituras terminadas ---
    tx.update(doc(wordsCol(roomId), turn.wordId), { guessed: true });
    tx.update(gRef, { score: group.score + 1 });

    if (!picked) {
      tx.update(rRef, { currentTurn: null, phase: 'roundEnd' });
    } else {
      tx.update(rRef, {
        remainingWordIds: picked.remainingWordIds,
        passedWordIds: picked.passedWordIds,
        currentTurn: { ...turn, wordId: picked.wordId, wordText: nextWordText },
      });
    }
  });
}

/**
 * Marca a palavra atual como passada: ela vai pra pilha de "usadas" do turno
 * atual (não volta direto pro sorteio). A próxima palavra sorteada vem do
 * que ainda está fora dessa pilha; só quando não sobrar mais nada fora dela
 * é que a pilha de usadas volta inteira a ser sorteável.
 */
export async function markPassed(roomId: string): Promise<void> {
  await runTransaction(db, async (tx) => {
    const rRef = roomRef(roomId);
    const roomSnap = await tx.get(rRef);
    if (!roomSnap.exists()) return;
    const room = roomSnap.data() as RoomDoc;
    const turn = room.currentTurn;
    if (!turn || !turn.wordId) return;

    const passedWithCurrent = [...room.passedWordIds, turn.wordId];
    const picked = pickNextWord(room.remainingWordIds, passedWithCurrent);
    if (!picked) return; // nunca deveria acontecer: acabamos de adicionar 1 item na pilha

    const nextWordSnap = await tx.get(doc(wordsCol(roomId), picked.wordId));
    const nextWordText = nextWordSnap.exists() ? (nextWordSnap.data() as WordDoc).text : '';

    // --- leituras terminadas ---
    tx.update(rRef, {
      remainingWordIds: picked.remainingWordIds,
      passedWordIds: picked.passedWordIds,
      currentTurn: { ...turn, wordId: picked.wordId, wordText: nextWordText },
    });
  });
}

/**
 * Chamado pelos clientes quando o cronômetro de 1 minuto zera. Idempotente:
 * se outro cliente já encerrou o turno, esta chamada não faz nada.
 * A palavra que estava em jogo volta pro saco sem pontuar, e o sistema já
 * sorteia o próximo jogador do próximo grupo da rodada.
 */
export async function endTurnOnTimeout(roomId: string): Promise<void> {
  await runTransaction(db, async (tx) => {
    const rRef = roomRef(roomId);
    const roomSnap = await tx.get(rRef);
    if (!roomSnap.exists()) return;
    const room = roomSnap.data() as RoomDoc;
    const turn = room.currentTurn;
    if (!turn || !turn.turnEndsAt || Date.now() < turn.turnEndsAt) return;

    const pointer = (room.groupTurnPointer + 1) % room.groupTurnOrder.length;
    const nextGroupId = room.groupTurnOrder[pointer];
    const nextGroupSnap = await tx.get(groupRef(roomId, nextGroupId));
    const nextGroup = nextGroupSnap.data() as GroupDoc;
    const { playerUid, pendingPlayers, usedPlayers } = pickNextPlayer(
      nextGroup.memberUids,
      nextGroup.pendingPlayers,
      nextGroup.usedPlayers,
    );
    const playerUserSnap = await tx.get(userRef(roomId, playerUid));
    const playerName = playerUserSnap.exists() ? (playerUserSnap.data() as UserDoc).name : '???';

    // --- leituras terminadas ---
    const newTurn: CurrentTurn = {
      groupId: nextGroupId,
      playerUid,
      playerName,
      wordId: null,
      wordText: null,
      turnEndsAt: null,
      startedAt: Date.now(),
    };

    // a pilha de "usadas" do grupo que estava jogando se desfaz aqui: tudo
    // volta pro saco geral, e o próximo grupo começa com a pilha zerada.
    tx.update(rRef, {
      currentTurn: newTurn,
      remainingWordIds: [...room.remainingWordIds, ...room.passedWordIds, turn.wordId as string],
      passedWordIds: [],
      groupTurnPointer: pointer,
    });
    tx.update(groupRef(roomId, nextGroupId), { pendingPlayers, usedPlayers });
  });
}

/** Usuário confirma "Estou Pronto" ao fim da rodada. */
export async function markReady(roomId: string, uid: string): Promise<void> {
  await writeBatch(db).update(userRef(roomId, uid), { ready: true }).commit();
  // tentativa otimista: se por acaso já formos o último a confirmar, avança na hora,
  // sem esperar o próprio listener em tempo real. Se não for (outros ainda não
  // propagaram), não tem problema: checkAndAdvanceRound roda de novo, reativamente,
  // assim que CADA cliente (inclusive este) observar via onSnapshot que todos
  // ficaram prontos — é isso que garante que a rodada nunca fica travada mesmo
  // se vários jogadores clicarem "Estou Pronto" quase ao mesmo tempo.
  await checkAndAdvanceRound(roomId).catch(() => undefined);
}

/**
 * Chamado sempre que a lista de usuários (já sincronizada em tempo real) muda.
 * Se todos estiverem prontos, tenta avançar a rodada. Seguro pra rodar em
 * paralelo em várias telas ao mesmo tempo: a transaction interna de
 * `advanceRoundOrFinish` só deixa o primeiro que chegar realmente mudar
 * alguma coisa, os outros viram no-op.
 */
export async function checkAndAdvanceRound(roomId: string): Promise<void> {
  const usersSnap = await getDocs(usersCol(roomId));
  if (usersSnap.empty) return;
  const allReady = usersSnap.docs.every((d) => d.data().ready === true);
  if (!allReady) return;

  const finished = await advanceRoundOrFinish(roomId);
  if (finished) {
    const roomSnap = await getDoc(roomRef(roomId));
    const room = roomSnap.data() as RoomDoc;
    if (room) await writeHallOfFameAndCleanup(roomId, room);
  }
}

/** Retorna true se o jogo terminou (última rodada concluída). */
async function advanceRoundOrFinish(roomId: string): Promise<boolean> {
  const groupsSnap = await getDocs(groupsCol(roomId));
  const groupIds = groupsSnap.docs.map((d) => d.id);
  let finished = false;

  await runTransaction(db, async (tx) => {
    // Reseta a cada tentativa: se o commit anterior desta mesma transaction
    // falhar por conflito de versão (outro cliente venceu a corrida) o SDK
    // chama esta função de novo do zero. Sem o reset, uma tentativa anterior
    // que chegou a marcar `finished = true` deixaria esse valor "vazando"
    // para a nova tentativa, mesmo que ela agora veja o jogo já finalizado
    // por outro cliente e não faça nada — fazendo o chamador achar (errado)
    // que foi ele quem terminou o jogo e disparar a gravação do Hall da Fama
    // e a limpeza da sala em duplicidade.
    finished = false;
    const rRef = roomRef(roomId);
    const roomSnap = await tx.get(rRef);
    if (!roomSnap.exists()) return;
    const room = roomSnap.data() as RoomDoc;
    if (room.phase !== 'roundEnd') return;

    const isLastRound = room.roundIndex >= room.modes.length - 1;
    if (isLastRound) {
      tx.update(rRef, { status: 'finished', phase: 'gameEnd', currentTurn: null });
      finished = true;
      return;
    }

    const newOrder = nextGroupOrder(room.groupTurnOrder);
    const firstGroupId = newOrder[0];
    const firstGroupSnap = await tx.get(groupRef(roomId, firstGroupId));
    const firstGroup = firstGroupSnap.data() as GroupDoc;
    const { playerUid, pendingPlayers, usedPlayers } = pickNextPlayer(firstGroup.memberUids, [], []);
    const playerUserSnap = await tx.get(userRef(roomId, playerUid));
    const playerName = playerUserSnap.exists() ? (playerUserSnap.data() as UserDoc).name : '???';

    // --- leituras terminadas ---
    const newTurn: CurrentTurn = {
      groupId: firstGroupId,
      playerUid,
      playerName,
      wordId: null,
      wordText: null,
      turnEndsAt: null,
      startedAt: Date.now(),
    };

    tx.update(rRef, {
      roundIndex: room.roundIndex + 1,
      phase: 'active',
      groupTurnOrder: newOrder,
      groupTurnPointer: 0,
      currentTurn: newTurn,
      remainingWordIds: room.allWordIds,
      passedWordIds: [],
    });
    tx.update(groupRef(roomId, firstGroupId), { pendingPlayers, usedPlayers });
    for (const groupId of groupIds) {
      if (groupId === firstGroupId) continue;
      tx.update(groupRef(roomId, groupId), { pendingPlayers: [], usedPlayers: [] });
    }
  });

  if (!finished) {
    const usersSnap = await getDocs(usersCol(roomId));
    const resetBatch = writeBatch(db);
    usersSnap.docs.forEach((d) => resetBatch.update(d.ref, { ready: false }));
    await resetBatch.commit();
  }

  return finished;
}

async function writeHallOfFameAndCleanup(roomId: string, room: RoomDoc): Promise<void> {
  const [groupsSnap, usersSnap] = await Promise.all([
    getDocs(groupsCol(roomId)),
    getDocs(usersCol(roomId)),
  ]);

  const batch = writeBatch(db);
  for (const groupDoc of groupsSnap.docs) {
    const group = groupDoc.data() as GroupDoc;
    const memberNames = usersSnap.docs
      .filter((u) => group.memberUids.includes(u.id))
      .map((u) => u.data().name as string);

    batch.set(doc(hallOfFameCol()), {
      roomId,
      groupName: group.name,
      isIndividual: group.isIndividual,
      memberNames,
      score: group.score,
      modes: room.modes,
      finishedAt: new Date(),
    });
  }
  await batch.commit();
  await cleanupRoom(roomId);
}

/**
 * Remove todo o rastro da sala (palavras, grupos, usuários e a sala em si)
 * agora que o resultado final já foi gravado no Hall da Fama. Isso também
 * libera o número da sala para ser reaproveitado numa partida futura.
 */
async function cleanupRoom(roomId: string): Promise<void> {
  const [wordsSnap, groupsSnap, usersSnap] = await Promise.all([
    getDocs(wordsCol(roomId)),
    getDocs(groupsCol(roomId)),
    getDocs(usersCol(roomId)),
  ]);
  const batch = writeBatch(db);
  wordsSnap.docs.forEach((d) => batch.delete(d.ref));
  groupsSnap.docs.forEach((d) => batch.delete(d.ref));
  usersSnap.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(roomRef(roomId));
  await batch.commit();
}
