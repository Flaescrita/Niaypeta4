import { useState } from 'react';
import { createGroup, joinGroup, playIndividually } from '../firebase/groups';
import type { WithId } from '../hooks/useRoomData';
import type { GroupDoc, UserDoc } from '../types';

interface Props {
  roomId: string;
  uid: string;
  name: string;
  users: WithId<UserDoc>[];
  groups: WithId<GroupDoc>[];
  currentGroupId: string | null;
}

export function GroupPicker({ roomId, uid, name, users, groups, currentGroupId }: Props) {
  const [editing, setEditing] = useState(!currentGroupId);
  const [newGroupName, setNewGroupName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const currentGroup = groups.find((g) => g.id === currentGroupId);
  const joinableGroups = groups.filter((g) => !g.data.isIndividual && g.id !== currentGroupId);

  function membersOf(group: WithId<GroupDoc>): string[] {
    return group.data.memberUids.map((memberUid) => {
      const u = users.find((x) => x.id === memberUid);
      return u ? u.data.name : '???';
    });
  }

  async function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    setBusy(true);
    setError('');
    try {
      await createGroup(roomId, uid, trimmed);
      setNewGroupName('');
      setEditing(false);
    } catch (err) {
      console.error(err);
      setError('Não deu pra criar o grupo.');
    } finally {
      setBusy(false);
    }
  }

  async function handleJoinGroup(groupId: string) {
    setBusy(true);
    setError('');
    try {
      await joinGroup(roomId, uid, groupId);
      setEditing(false);
    } catch (err) {
      console.error(err);
      setError('Não deu pra entrar nesse grupo.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePlayIndividually() {
    setBusy(true);
    setError('');
    try {
      await playIndividually(roomId, uid, name);
      setEditing(false);
    } catch (err) {
      console.error(err);
      setError('Não deu pra jogar sozinho agora.');
    } finally {
      setBusy(false);
    }
  }

  if (!editing && currentGroup) {
    return (
      <div className="stack">
        <div className="pill pill-accent" style={{ alignSelf: 'flex-start' }}>
          {currentGroup.data.isIndividual ? '🙋 Jogando sozinho' : `👥 ${currentGroup.data.name}`}
        </div>
        {!currentGroup.data.isIndividual && (
          <p className="muted">Integrantes: {membersOf(currentGroup).join(', ')}</p>
        )}
        <button className="btn btn-secondary" onClick={() => setEditing(true)}>
          Trocar escolha
        </button>
      </div>
    );
  }

  return (
    <div className="stack">
      <button className="btn btn-secondary btn-block" disabled={busy} onClick={handlePlayIndividually}>
        🙋 Jogar sozinho
      </button>

      {joinableGroups.length > 0 && (
        <div className="stack" style={{ gap: 8 }}>
          {joinableGroups.map((group) => (
            <button
              key={group.id}
              className="btn btn-secondary btn-block"
              disabled={busy}
              onClick={() => handleJoinGroup(group.id)}
            >
              👥 Entrar em "{group.data.name}" ({membersOf(group).join(', ')})
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleCreateGroup} className="stack" style={{ gap: 8 }}>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="new-group">Ou crie um novo grupo</label>
          <input
            id="new-group"
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            placeholder="Nome do grupo"
            maxLength={30}
          />
        </div>
        <button className="btn btn-block" type="submit" disabled={busy || !newGroupName.trim()}>
          Criar grupo
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
