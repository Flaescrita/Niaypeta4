import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { useRoomData } from '../hooks/useRoomData';
import { LobbyPage } from './LobbyPage';
import { WordSubmissionPage } from './WordSubmissionPage';
import { GameRoundPage } from './GameRoundPage';
import { RoundEndPage } from './RoundEndPage';
import { FinalRankingPage } from './FinalRankingPage';

export function RoomPage() {
  const { roomId = '' } = useParams();
  const navigate = useNavigate();
  const { uid, name, loadingAuth, setNameAndRoom } = useSession();
  const { room, users, groups, loading, error } = useRoomData(roomId, !loadingAuth && !!uid);
  const [reachedFinished, setReachedFinished] = useState(false);

  useEffect(() => {
    if (!loadingAuth && !name) {
      setNameAndRoom('', roomId);
      navigate('/');
    }
  }, [loadingAuth, name, roomId, navigate, setNameAndRoom]);

  useEffect(() => {
    if (room?.status === 'finished') setReachedFinished(true);
  }, [room?.status]);

  if (loadingAuth || loading || !uid || !name) {
    return (
      <div className="card center-text">
        <p className="muted">Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card center-text">
        <p className="error-text">{error}</p>
      </div>
    );
  }

  if (reachedFinished) {
    return <FinalRankingPage roomId={roomId} />;
  }

  if (!room) {
    return (
      <div className="card center-text">
        <p className="muted">Essa sala não existe (mais). Volte pro início e crie uma nova.</p>
      </div>
    );
  }

  if (room.status === 'lobby') {
    return <LobbyPage roomId={roomId} uid={uid} name={name} room={room} users={users} groups={groups} />;
  }

  if (room.status === 'writing') {
    const currentUser = users.find((u) => u.id === uid);
    return (
      <WordSubmissionPage
        roomId={roomId}
        uid={uid}
        users={users}
        hasSubmitted={currentUser?.data.hasSubmittedWords ?? false}
      />
    );
  }

  if (room.status === 'playing') {
    if (room.phase === 'roundEnd') {
      return <RoundEndPage roomId={roomId} uid={uid} room={room} groups={groups} users={users} />;
    }
    return <GameRoundPage roomId={roomId} uid={uid} room={room} groups={groups} />;
  }

  return (
    <div className="card center-text">
      <p className="muted">Carregando...</p>
    </div>
  );
}
