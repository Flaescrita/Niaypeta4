import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { wipeAllRooms, wipeAllUsers, wipeHallOfFame } from '../firebase/admin';

const ADMIN_SESSION_KEY = 'sapoverde-admin';

type ActionKey = 'rooms' | 'users' | 'hallOfFame';

export function AdminPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<ActionKey | null>(null);
  const [messages, setMessages] = useState<Partial<Record<ActionKey, string>>>({});

  useEffect(() => {
    if (sessionStorage.getItem(ADMIN_SESSION_KEY) !== '1') {
      navigate('/');
    }
  }, [navigate]);

  async function runAction(key: ActionKey, confirmText: string, action: () => Promise<string>) {
    if (!window.confirm(confirmText)) return;
    setBusy(key);
    setMessages((m) => ({ ...m, [key]: undefined }));
    try {
      const resultText = await action();
      setMessages((m) => ({ ...m, [key]: resultText }));
    } catch (err) {
      console.error(err);
      setMessages((m) => ({ ...m, [key]: 'Deu erro, confere o console.' }));
    } finally {
      setBusy(null);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    navigate('/');
  }

  return (
    <div className="stack">
      <div className="card center-text">
        <h2>🛠️ Administração</h2>
        <p className="muted">Ações destrutivas, sem volta. Use com cuidado.</p>
      </div>

      <div className="card stack">
        <div>
          <h3 style={{ marginBottom: 6 }}>Apagar salas</h3>
          <p className="muted" style={{ marginBottom: 12 }}>
            Apaga todas as salas ativas, com seus grupos e palavras.
          </p>
          <button
            className="btn btn-danger btn-block"
            disabled={busy !== null}
            onClick={() =>
              runAction('rooms', 'Isso vai apagar TODAS as salas (grupos e palavras inclusos). Tem certeza?', async () => {
                const { rooms } = await wipeAllRooms();
                return `Pronto: ${rooms} sala(s) apagada(s).`;
              })
            }
          >
            {busy === 'rooms' ? 'Apagando...' : '🗑️ Apagar salas'}
          </button>
          {messages.rooms && <p className="muted">{messages.rooms}</p>}
        </div>
      </div>

      <div className="card stack">
        <div>
          <h3 style={{ marginBottom: 6 }}>Apagar usuários</h3>
          <p className="muted" style={{ marginBottom: 12 }}>
            Apaga os usuários de dentro de cada sala (a sala em si continua existindo).
          </p>
          <button
            className="btn btn-danger btn-block"
            disabled={busy !== null}
            onClick={() =>
              runAction('users', 'Isso vai apagar TODOS os usuários de todas as salas. Tem certeza?', async () => {
                const { users } = await wipeAllUsers();
                return `Pronto: ${users} usuário(s) apagado(s).`;
              })
            }
          >
            {busy === 'users' ? 'Apagando...' : '🗑️ Apagar usuários'}
          </button>
          {messages.users && <p className="muted">{messages.users}</p>}
        </div>
      </div>

      <div className="card stack">
        <div>
          <h3 style={{ marginBottom: 6 }}>Apagar Hall da Fama</h3>
          <p className="muted" style={{ marginBottom: 12 }}>
            Apaga todo o histórico de partidas do Hall da Fama.
          </p>
          <button
            className="btn btn-danger btn-block"
            disabled={busy !== null}
            onClick={() =>
              runAction('hallOfFame', 'Isso vai apagar TODO o Hall da Fama. Tem certeza?', async () => {
                const { entries } = await wipeHallOfFame();
                return `Pronto: ${entries} registro(s) apagado(s).`;
              })
            }
          >
            {busy === 'hallOfFame' ? 'Apagando...' : '🗑️ Apagar Hall da Fama'}
          </button>
          {messages.hallOfFame && <p className="muted">{messages.hallOfFame}</p>}
        </div>
      </div>

      <button className="btn btn-secondary btn-block" onClick={handleLogout}>
        Sair da administração
      </button>
    </div>
  );
}
