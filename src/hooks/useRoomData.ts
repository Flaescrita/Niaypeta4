import { useEffect, useState } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { roomRef, usersCol } from '../firebase/rooms';
import { groupsCol } from '../firebase/groups';
import { wordsCol } from '../firebase/words';
import type { GroupDoc, RoomDoc, UserDoc, WordDoc } from '../types';

export interface WithId<T> {
  id: string;
  data: T;
}

interface RoomData {
  room: RoomDoc | null;
  users: WithId<UserDoc>[];
  groups: WithId<GroupDoc>[];
  words: WithId<WordDoc>[];
  loading: boolean;
  error: string | null;
}

/**
 * `ready` deve refletir se o login anônimo do Firebase já terminou. Assinar os
 * listeners antes disso faz o Firestore recusar com "permission-denied" (as regras
 * exigem usuário autenticado) e, sem essa trava, o listener morre silenciosamente
 * e a tela fica travada em "carregando" pra sempre — não há retry automático do
 * onSnapshot depois de um erro de permissão.
 */
export function useRoomData(roomId: string, ready: boolean): RoomData {
  const [room, setRoom] = useState<RoomDoc | null>(null);
  const [users, setUsers] = useState<WithId<UserDoc>[]>([]);
  const [groups, setGroups] = useState<WithId<GroupDoc>[]>([]);
  const [words, setWords] = useState<WithId<WordDoc>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId || !ready) return;
    setLoading(true);
    setError(null);

    const onError = (err: unknown) => {
      console.error('Falha ao sincronizar dados da sala:', err);
      setError('Não deu pra sincronizar com a sala. Recarregue a página.');
      setLoading(false);
    };

    const unsubRoom = onSnapshot(
      roomRef(roomId),
      (snap) => {
        setRoom(snap.exists() ? (snap.data() as RoomDoc) : null);
        setLoading(false);
      },
      onError,
    );
    const unsubUsers = onSnapshot(
      usersCol(roomId),
      (snap) => setUsers(snap.docs.map((d) => ({ id: d.id, data: d.data() as UserDoc }))),
      onError,
    );
    const unsubGroups = onSnapshot(
      groupsCol(roomId),
      (snap) => setGroups(snap.docs.map((d) => ({ id: d.id, data: d.data() as GroupDoc }))),
      onError,
    );
    const unsubWords = onSnapshot(
      wordsCol(roomId),
      (snap) => setWords(snap.docs.map((d) => ({ id: d.id, data: d.data() as WordDoc }))),
      onError,
    );

    return () => {
      unsubRoom();
      unsubUsers();
      unsubGroups();
      unsubWords();
    };
  }, [roomId, ready]);

  return { room, users, groups, words, loading, error };
}
