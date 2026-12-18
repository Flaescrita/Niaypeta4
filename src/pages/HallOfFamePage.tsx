import { useHallOfFame } from '../hooks/useHallOfFame';
import { GAME_MODE_LABELS } from '../types';

export function HallOfFamePage() {
  const { entries, error } = useHallOfFame();

  return (
    <div className="stack">
      <div className="card center-text">
        <h2>🏆 Hall da Fama</h2>
        <p className="muted">Os grupos com mais pontos de todas as partidas.</p>
      </div>

      <div className="card">
        {error ? (
          <p className="error-text center-text">{error}</p>
        ) : entries.length === 0 ? (
          <p className="muted center-text">Ninguém entrou pro hall da fama ainda. Vai ser você!</p>
        ) : (
          <div className="stack" style={{ gap: 10 }}>
            {entries.map((entry, i) => (
              <div
                key={entry.id}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}º`}{' '}
                  {entry.data.isIndividual ? '🙋' : '👥'} <strong>{entry.data.groupName}</strong>
                  {!entry.data.isIndividual && (
                    <span className="muted"> ({entry.data.memberNames.join(', ')})</span>
                  )}
                  <br />
                  <span className="muted" style={{ fontSize: 13 }}>
                    {entry.data.modes.map((m) => GAME_MODE_LABELS[m]).join(' → ')}
                  </span>
                </span>
                <strong>{entry.data.score} pt</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
