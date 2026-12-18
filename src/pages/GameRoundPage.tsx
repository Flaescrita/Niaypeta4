import { useState } from 'react';
import paperImg from '../assets/cincopalavras.webp';
import { drawWord, markCorrect, markPassed } from '../firebase/game';
import { useTurnTimer } from '../hooks/useTurnTimer';
import { GAME_MODE_LABELS, GAME_MODE_RULES } from '../types';
import type { WithId } from '../hooks/useRoomData';
import type { GroupDoc, RoomDoc } from '../types';

interface Props {
  roomId: string;
  uid: string;
  room: RoomDoc;
  groups: WithId<GroupDoc>[];
}

export function GameRoundPage({ roomId, uid, room, groups }: Props) {
  const turn = room.currentTurn;
  const remainingMs = useTurnTimer(roomId, turn?.turnEndsAt ?? null);
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const mode = room.modes[room.roundIndex];
  const group = groups.find((g) => g.id === turn?.groupId);
  const isMyTurn = !!turn && turn.playerUid === uid;
  const wordDrawn = !!turn?.wordId;
  const [submitting, setSubmitting] = useState(false);

  async function guarded(action: () => Promise<void>) {
    if (submitting) return;
    setSubmitting(true);
    try {
      await action();
    } finally {
      setSubmitting(false);
    }
  }

  const handleDraw = () => guarded(() => drawWord(roomId, uid));
  const handleCorrect = () => guarded(() => markCorrect(roomId));
  const handlePassed = () => guarded(() => markPassed(roomId));

  return (
    <div className="stack">
      <div className="progress-badge">
        Rodada {room.roundIndex + 1}/{room.modes.length} · {GAME_MODE_LABELS[mode]}
      </div>

      <div className="card">
        <p className="muted center-text" style={{ marginBottom: 4 }}>
          {GAME_MODE_RULES[mode]}
        </p>
      </div>

      {!turn ? (
        <div className="card center-text">
          <p className="muted">Preparando a próxima rodada...</p>
        </div>
      ) : isMyTurn && !wordDrawn ? (
        <div className="card word-card">
          <h2 style={{ marginBottom: 12 }}>É a sua vez!</h2>
          <p className="muted" style={{ marginBottom: 20 }}>
            Clique para sortear uma palavra. Só você vai ver o que está escrito.
          </p>
          <button className="btn" onClick={handleDraw} disabled={submitting}>
            🎴 Sortear Palavra
          </button>
        </div>
      ) : isMyTurn && wordDrawn ? (
        <div className="card word-card">
          <p className={`timer-ring ${remainingSeconds <= 10 ? 'warning' : ''}`} style={{ marginBottom: 16 }}>
            {remainingSeconds}s
          </p>
          <div className="word-card-big">
            <img src={paperImg} alt="" />
            <span>{turn.wordText}</span>
          </div>
          <div className="button-row">
            <button className="btn" onClick={handleCorrect} disabled={submitting}>
              ✅ Acertei
            </button>
            <button className="btn btn-secondary" onClick={handlePassed} disabled={submitting}>
              ⏭️ Passei
            </button>
          </div>
        </div>
      ) : (
        <div className="card word-card">
          {wordDrawn && (
            <p className={`timer-ring ${remainingSeconds <= 10 ? 'warning' : ''}`} style={{ marginBottom: 16 }}>
              {remainingSeconds}s
            </p>
          )}
          <h3 style={{ marginBottom: 6 }}>
            Vez de {turn.playerName} {group && !group.data.isIndividual && <>({group.data.name})</>}
          </h3>
          <p className="muted">
            {wordDrawn ? 'Adivinhem antes que o tempo acabe!' : 'Aguardando sortear a palavra...'}
          </p>
        </div>
      )}
    </div>
  );
}
