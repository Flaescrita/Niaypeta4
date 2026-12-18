import { collection, orderBy, query, where } from 'firebase/firestore';
import { db } from './config';

export function hallOfFameCol() {
  return collection(db, 'hallOfFame');
}

export function hallOfFameQuery() {
  return query(hallOfFameCol(), orderBy('score', 'desc'));
}

export function hallOfFameByRoomQuery(roomId: string) {
  return query(hallOfFameCol(), where('roomId', '==', roomId));
}
