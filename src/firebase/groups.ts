import {
  collection,
  deleteDoc,
  doc,
  runTransaction,
  serverTimestamp,
  type Transaction,
} from 'firebase/firestore';
import { db } from './config';
import { userRef } from './rooms';
import type { GroupDoc } from '../types';

export function groupsCol(roomId: string) {
  return collection(db, 'rooms', roomId, 'groups');
}

export function groupRef(roomId: string, groupId: string) {
  return doc(db, 'rooms', roomId, 'groups', groupId);
}

async function leaveCurrentGroup(
  tx: Transaction,
  roomId: string,
  uid: string,
  currentGroupId: string | null,
) {
  if (!currentGroupId) return;
  const gRef = groupRef(roomId, currentGroupId);
  const gSnap = await tx.get(gRef);
  if (!gSnap.exists()) return;
  const data = gSnap.data() as GroupDoc;
  const remaining = data.memberUids.filter((id) => id !== uid);
  if (remaining.length === 0) {
    tx.delete(gRef);
  } else {
    tx.update(gRef, { memberUids: remaining });
  }
}

export async function createGroup(roomId: string, uid: string, name: string): Promise<string> {
  const newGroupRef = doc(groupsCol(roomId));
  await runTransaction(db, async (tx) => {
    const uRef = userRef(roomId, uid);
    const uSnap = await tx.get(uRef);
    const currentGroupId = uSnap.exists() ? (uSnap.data().groupId as string | null) : null;

    await leaveCurrentGroup(tx, roomId, uid, currentGroupId);

    const newGroup: GroupDoc = {
      name,
      isIndividual: false,
      memberUids: [uid],
      score: 0,
      pendingPlayers: [],
      usedPlayers: [],
      createdAt: serverTimestamp(),
    };
    tx.set(newGroupRef, newGroup);
    tx.update(uRef, { groupId: newGroupRef.id });
  });
  return newGroupRef.id;
}

export async function joinGroup(roomId: string, uid: string, groupId: string): Promise<void> {
  await runTransaction(db, async (tx) => {
    const uRef = userRef(roomId, uid);
    const uSnap = await tx.get(uRef);
    const currentGroupId = uSnap.exists() ? (uSnap.data().groupId as string | null) : null;
    if (currentGroupId === groupId) return;

    await leaveCurrentGroup(tx, roomId, uid, currentGroupId);

    const gRef = groupRef(roomId, groupId);
    const gSnap = await tx.get(gRef);
    if (!gSnap.exists()) throw new Error('Grupo não encontrado');
    const data = gSnap.data() as GroupDoc;
    if (!data.memberUids.includes(uid)) {
      tx.update(gRef, { memberUids: [...data.memberUids, uid] });
    }
    tx.update(uRef, { groupId });
  });
}

export async function playIndividually(roomId: string, uid: string, name: string): Promise<string> {
  const newGroupRef = doc(groupsCol(roomId));
  await runTransaction(db, async (tx) => {
    const uRef = userRef(roomId, uid);
    const uSnap = await tx.get(uRef);
    const currentGroupId = uSnap.exists() ? (uSnap.data().groupId as string | null) : null;

    await leaveCurrentGroup(tx, roomId, uid, currentGroupId);

    const newGroup: GroupDoc = {
      name,
      isIndividual: true,
      memberUids: [uid],
      score: 0,
      pendingPlayers: [],
      usedPlayers: [],
      createdAt: serverTimestamp(),
    };
    tx.set(newGroupRef, newGroup);
    tx.update(uRef, { groupId: newGroupRef.id });
  });
  return newGroupRef.id;
}

export async function deleteGroupIfEmpty(roomId: string, groupId: string): Promise<void> {
  await deleteDoc(groupRef(roomId, groupId)).catch(() => undefined);
}
