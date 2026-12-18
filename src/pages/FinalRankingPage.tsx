import { Link } from 'react-router-dom';
import { useHallOfFameForRoom } from '../hooks/useHallOfFame';

interface Props {
  roomId: string;
}

export function FinalRankingPage({ roomId }: Props) {
  const { entries, error } = useHallOfFameForRoom(roomId);
  const sorted = entries.slice().sort((a, b) => b.data.score - a.data.score);

  return (
    <div className="stack">
      <div className="card center-text">
        <h2 style={{ marginBottom: 4 }}>🏁 Fim de jogo!</h2>
        <p className="muted">Resultado final da sala {roomId}</p>
      </div>

      <div className="card">
        {error ? (
          <p className="error-text center-text">{error}</p>
        ) : sorted.length === 0 ? (
          <p className="muted center-text">Calculando o resultado final...</p>
        ) : (
          <div className="stack" style={{ gap: 10 }}>
            {sorted.map((entry, i) => (
              <div key={entry.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '▫️'}{' '}
                  {entry.data.isIndividual ? '🙋' : '👥'} {entry.data.groupName}
                  {!entry.data.isIndividual && (
                    <span className="muted"> ({entry.data.memberNames.join(', ')})</span>
                  )}
                </span>
                <strong>{entry.data.score} pt</strong>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="button-row">
        <Link to="/" className="btn btn-secondary" style={{ textAlign: 'center', textDecoration: 'none' }}>
          Jogar de novo
        </Link>
        <Link to="/hall-da-fama" className="btn" style={{ textAlign: 'center', textDecoration: 'none' }}>
          🏆 Hall da Fama
        </Link>
      </div>
    </div>
  );
}
