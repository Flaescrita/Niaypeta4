import { collection, getDocs, writeBatch, type DocumentReference } from 'firebase/firestore';
import { db } from './config';

const BATCH_CHUNK_SIZE = 450; // margem de segurança abaixo do limite de 500 do Firestore

async function deleteRefsInChunks(refs: DocumentReference[]): Promise<void> {
  for (let i = 0; i < refs.length; i += BATCH_CHUNK_SIZE) {
    const batch = writeBatch(db);
    refs.slice(i, i + BATCH_CHUNK_SIZE).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
}

/** Apaga toda sala (documento da sala + usuários/grupos/palavras dela). */
export async function wipeAllRooms(): Promise<{ rooms: number }> {
  const roomsSnap = await getDocs(collection(db, 'rooms'));

  // Salas são independentes entre si, então processamos todas em paralelo em
  // vez de uma por uma — com dezenas de salas acumuladas, o loop sequencial
  // chegava a levar mais de um minuto só em ida-e-volta de rede.
  await Promise.all(
    roomsSnap.docs.map(async (roomDoc) => {
      const roomId = roomDoc.id;
      const [usersSnap, groupsSnap, wordsSnap] = await Promise.all([
        getDocs(collection(db, 'rooms', roomId, 'users')),
        getDocs(collection(db, 'rooms', roomId, 'groups')),
        getDocs(collection(db, 'rooms', roomId, 'words')),
      ]);

      await deleteRefsInChunks([
        ...usersSnap.docs.map((d) => d.ref),
        ...groupsSnap.docs.map((d) => d.ref),
        ...wordsSnap.docs.map((d) => d.ref),
        roomDoc.ref,
      ]);
    }),
  );

  return { rooms: roomsSnap.size };
}

/** Apaga só os usuários de dentro de cada sala (sala/grupos/palavras continuam existindo). */
export async function wipeAllUsers(): Promise<{ users: number }> {
  const roomsSnap = await getDocs(collection(db, 'rooms'));

  const counts = await Promise.all(
    roomsSnap.docs.map(async (roomDoc) => {
      const usersSnap = await getDocs(collection(db, 'rooms', roomDoc.id, 'users'));
      await deleteRefsInChunks(usersSnap.docs.map((d) => d.ref));
      return usersSnap.size;
    }),
  );

  return { users: counts.reduce((sum, n) => sum + n, 0) };
}

/** Apaga todo o histórico do Hall da Fama. */
export async function wipeHallOfFame(): Promise<{ entries: number }> {
  const snap = await getDocs(collection(db, 'hallOfFame'));
  await deleteRefsInChunks(snap.docs.map((d) => d.ref));
  return { entries: snap.size };
}
