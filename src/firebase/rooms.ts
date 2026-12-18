import {
  collection,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { db } from './config';
import type { GameMode, RoomDoc, UserDoc } from '../types';

export function roomRef(roomId: string) {
  return doc(db, 'rooms', roomId);
}

export function usersCol(roomId: string) {
  return collection(db, 'rooms', roomId, 'users');
}

export function userRef(roomId: string, uid: string) {
  return doc(db, 'rooms', roomId, 'users', uid);
}

export async function roomExists(roomId: string): Promise<boolean> {
  const snap = await getDoc(roomRef(roomId));
  return snap.exists();
}

/** Cria a sala se não existir e garante o documento do usuário nela. */
export async function joinRoom(roomId: string, uid: string, name: string): Promise<void> {
  await runTransaction(db, async (tx) => {
    const rRef = roomRef(roomId);
    const uRef = userRef(roomId, uid);
    const [roomSnap, userSnap] = await Promise.all([tx.get(rRef), tx.get(uRef)]);

    if (userSnap.exists()) {
      tx.update(uRef, { name });
      return;
    }

    if (!roomSnap.exists()) {
      const newRoom: RoomDoc & { userCount: number } = {
        createdAt: serverTimestamp(),
        hostUid: uid,
        status: 'lobby',
        modes: [],
        roundIndex: -1,
        phase: 'active',
        groupTurnOrder: [],
        groupTurnPointer: 0,
        currentTurn: null,
        remainingWordIds: [],
        passedWordIds: [],
        allWordIds: [],
        totalWordCount: 0,
        userCount: 1,
      };
      tx.set(rRef, newRoom);
      const newUser: UserDoc = {
        name,
        groupId: null,
        hasSubmittedWords: false,
        ready: false,
        joinOrder: 0,
        joinedAt: serverTimestamp(),
      };
      tx.set(uRef, newUser);
      return;
    }

    const userCount = (roomSnap.data().userCount as number) ?? 0;
    tx.update(rRef, { userCount: userCount + 1 });
    const newUser: UserDoc = {
      name,
      groupId: null,
      hasSubmittedWords: false,
      ready: false,
      joinOrder: userCount,
      joinedAt: serverTimestamp(),
    };
    tx.set(uRef, newUser);
  });
}

export async function setRoomModes(roomId: string, modes: GameMode[]): Promise<void> {
  await updateDoc(roomRef(roomId), { modes });
}

export async function startWriting(roomId: string): Promise<void> {
  await updateDoc(roomRef(roomId), { status: 'writing' });
}

export function isHost(room: RoomDoc | undefined, uid: string | undefined): boolean {
  if (!room || !uid) return false;
  return room.hostUid === uid;
}

export type { Firestore };
