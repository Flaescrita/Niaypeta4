import { useState } from 'react';
import { setRoomModes, startWriting, isHost } from '../firebase/rooms';
import { GroupPicker } from '../components/GroupPicker';
import { ModeSelector } from '../components/ModeSelector';
import type { WithId } from '../hooks/useRoomData';
import type { GroupDoc, RoomDoc, UserDoc, GameMode } from '../types';

interface Props {
  roomId: string;
  uid: string;
  name: string;
  room: RoomDoc;
  users: WithId<UserDoc>[];
  groups: WithId<GroupDoc>[];
}

export function LobbyPage({ roomId, uid, name, room, users, groups }: Props) {
  const [starting, setStarting] = useState(false);
  const hostView = isHost(room, uid);
  const currentUser = users.find((u) => u.id === uid);

  const everyoneChoseGroup = users.length > 0 && users.every((u) => u.data.groupId !== null);
  const canStart = room.modes.length > 0 && everyoneChoseGroup;

  async function handleModesChange(modes: GameMode[]) {
    await setRoomModes(roomId, modes);
  }

  async function handleStartGame() {
    setStarting(true);
    try {
      await startWriting(roomId);
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h2 style={{ marginBottom: 4 }}>Sala {roomId}</h2>
        <p className="muted">{users.length} participante(s) na sala</p>
        <div className="stack" style={{ marginTop: 12, gap: 6 }}>
          {users.map((u) => {
            const group = groups.find((g) => g.id === u.data.groupId);
            return (
              <div
                key={u.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: '4px 12px',
                  fontSize: 15,
                }}
              >
                <span style={{ overflowWrap: 'anywhere' }}>
                  {u.data.name} {u.id === room.hostUid && <span className="pill">host</span>}
                </span>
                <span className="muted" style={{ overflowWrap: 'anywhere' }}>
                  {group ? (group.data.isIndividual ? 'sozinho' : group.data.name) : 'escolhendo...'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Modos de jogo</h3>
        {hostView ? (
          <ModeSelector modes={room.modes} editable onChange={handleModesChange} />
        ) : room.modes.length > 0 ? (
          <ModeSelector modes={room.modes} editable={false} onChange={() => undefined} />
        ) : (
          <p className="muted">Aguardando o host escolher os modos de jogo...</p>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Como você vai jogar?</h3>
        <GroupPicker
          roomId={roomId}
          uid={uid}
          name={name}
          users={users}
          groups={groups}
          currentGroupId={currentUser?.data.groupId ?? null}
        />
      </div>

      <button className="btn btn-block" disabled={!canStart || starting} onClick={handleStartGame}>
        {starting ? 'Começando...' : 'Começar jogo'}
      </button>
      {!canStart && (
        <p className="muted center-text">
          {room.modes.length === 0
            ? 'O host precisa escolher pelo menos um modo de jogo.'
            : 'Todo mundo precisa escolher um grupo (ou jogar sozinho) antes de começar.'}
        </p>
      )}
    </div>
  );
}
