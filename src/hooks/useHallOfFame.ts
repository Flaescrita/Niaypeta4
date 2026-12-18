import { useEffect, useState } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { hallOfFameByRoomQuery, hallOfFameQuery } from '../firebase/hallOfFame';
import type { HallOfFameEntry } from '../types';
import type { WithId } from './useRoomData';

interface HallOfFameResult {
  entries: WithId<HallOfFameEntry>[];
  error: string | null;
}

export function useHallOfFame(): HallOfFameResult {
  const [entries, setEntries] = useState<WithId<HallOfFameEntry>[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      hallOfFameQuery(),
      (snap) => setEntries(snap.docs.map((d) => ({ id: d.id, data: d.data() as HallOfFameEntry }))),
      (err) => {
        console.error('Falha ao carregar o Hall da Fama:', err);
        setError('Não deu pra carregar o Hall da Fama agora. Recarregue a página.');
      },
    );
    return unsub;
  }, []);

  return { entries, error };
}

export function useHallOfFameForRoom(roomId: string): HallOfFameResult {
  const [entries, setEntries] = useState<WithId<HallOfFameEntry>[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) return;
    const unsub = onSnapshot(
      hallOfFameByRoomQuery(roomId),
      (snap) => setEntries(snap.docs.map((d) => ({ id: d.id, data: d.data() as HallOfFameEntry }))),
      (err) => {
        console.error('Falha ao carregar o resultado final da sala:', err);
        setError('Não deu pra carregar o placar final. Confira a aba Hall da Fama.');
      },
    );
    return unsub;
  }, [roomId]);

  return { entries, error };
}
