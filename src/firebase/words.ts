import {
  collection,
  doc,
  getDocs,
  increment,
  writeBatch,
} from 'firebase/firestore';
import { db } from './config';
import { roomRef, usersCol } from './rooms';
import { startFirstRound } from './game';
import type { WordDoc } from '../types';

export function wordsCol(roomId: string) {
  return collection(db, 'rooms', roomId, 'words');
}

/** Salva as 5 palavras do usuário e, se for o último a faltar, inicia o jogo. */
export async function submitWords(roomId: string, uid: string, words: string[]): Promise<void> {
  const batch = writeBatch(db);
  for (const text of words) {
    const wRef = doc(wordsCol(roomId));
    const word: WordDoc = { text: text.trim(), ownerUid: uid, guessed: false };
    batch.set(wRef, word);
  }
  const uRef = doc(db, 'rooms', roomId, 'users', uid);
  batch.update(uRef, { hasSubmittedWords: true });
  batch.update(roomRef(roomId), { totalWordCount: increment(words.length) });
  await batch.commit();

  const usersSnap = await getDocs(usersCol(roomId));
  const allSubmitted = usersSnap.docs.every((d) => d.data().hasSubmittedWords === true);
  if (allSubmitted) {
    await startFirstRound(roomId);
  }
}
