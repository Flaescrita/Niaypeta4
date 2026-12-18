import { useEffect, useState } from 'react';
import { checkAndAdvanceRound, markReady } from '../firebase/game';
import { GAME_MODE_LABELS } from '../types';
import type { WithId } from '../hooks/useRoomData';
import type { GroupDoc, RoomDoc, UserDoc } from '../types';

interface Props {
  roomId: string;
  uid: string;
  room: RoomDoc;
  groups: WithId<GroupDoc>[];
  users: WithId<UserDoc>[];
}

export function RoundEndPage({ roomId, uid, room, groups, users }: Props) {
  const [sending, setSending] = useState(false);
  const currentUser = users.find((u) => u.id === uid);
  const readyCount = users.filter((u) => u.data.ready).length;
  const isLastRound = room.roundIndex >= room.modes.length - 1;

  // rede de segurança reativa: sempre que a lista de usuários (sincronizada em
  // tempo real) mudar, checa se todos já estão prontos. Isso garante que a
  // rodada avança mesmo se vários jogadores clicarem "Estou Pronto" quase ao
  // mesmo tempo e a tentativa otimista de cada clique individual não perceber
  // que os outros também já confirmaram.
  useEffect(() => {
    if (users.length > 0 && users.every((u) => u.data.ready)) {
      checkAndAdvanceRound(roomId).catch(() => undefined);
    }
  }, [roomId, users]);

  async function handleReady() {
    setSending(true);
    try {
      await markReady(roomId, uid);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="stack">
      <div className="card center-text">
        <h2 style={{ marginBottom: 4 }}>
          Fim da rodada de {GAME_MODE_LABELS[room.modes[room.roundIndex]]}!
        </h2>
        <p className="muted">
          {isLastRound ? 'Essa era a última rodada.' : 'Próxima rodada já já...'}
        </p>
      </div>

      <div className="card">
        <h3 className="center-text" style={{ marginBottom: 16 }}>
          Placar
        </h3>
        <div className="stack" style={{ gap: 8 }}>
          {groups
            .slice()
            .sort((a, b) => b.data.score - a.data.score)
            .map((g, i) => (
              <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '▫️'} {g.data.name}
                </span>
                <strong>{g.data.score} pt</strong>
              </div>
            ))}
        </div>
      </div>

      <button className="btn btn-block" disabled={sending || currentUser?.data.ready} onClick={handleReady}>
        {currentUser?.data.ready ? 'Aguardando os outros...' : 'Estou Pronto'}
      </button>
      <p className="muted center-text">
        {readyCount}/{users.length} prontos
      </p>
    </div>
  );
}
