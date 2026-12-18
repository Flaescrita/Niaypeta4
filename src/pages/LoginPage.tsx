import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../contexts/SessionContext';
import { joinRoom } from '../firebase/rooms';

const ADMIN_CODE = 'DnD5ePkm7Mar';
const ADMIN_SESSION_KEY = 'sapoverde-admin';

export function LoginPage() {
  const navigate = useNavigate();
  const { uid, loadingAuth, name: savedName, roomId: savedRoomId, setNameAndRoom } = useSession();
  const [name, setName] = useState(savedName);
  const [roomId, setRoomId] = useState(savedRoomId);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const trimmedRoom = roomId.trim();

    if (trimmedRoom === ADMIN_CODE) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      navigate('/admin');
      return;
    }

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Digite seu nome.');
      return;
    }
    if (!/^\d+$/.test(trimmedRoom)) {
      setError('O número da sala deve conter apenas números.');
      return;
    }
    if (!uid) {
      setError('Ainda conectando... tenta de novo em instantes.');
      return;
    }

    setSubmitting(true);
    try {
      await joinRoom(trimmedRoom, uid, trimmedName);
      setNameAndRoom(trimmedName, trimmedRoom);
      navigate(`/sala/${trimmedRoom}`);
    } catch (err) {
      console.error(err);
      setError('Não deu pra entrar na sala. Tenta de novo.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 420, margin: '40px auto 0' }}>
      <h1 style={{ fontSize: 30, marginBottom: 6 }} className="center-text">
        🐸 Sapo Verde
      </h1>
      <p className="muted center-text" style={{ marginBottom: 24 }}>
        Descreva, faça mímica e adivinhe palavras com a galera.
      </p>
      <form onSubmit={handleSubmit} className="stack">
        <div className="field">
          <label htmlFor="name">Seu nome</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Como você quer ser chamado"
            maxLength={30}
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="room">Número da sala</label>
          <input
            id="room"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Ex: 1234"
            inputMode="numeric"
            maxLength={20}
          />
        </div>
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-block" type="submit" disabled={submitting || loadingAuth}>
          {submitting ? 'Entrando...' : 'Entrar na sala'}
        </button>
      </form>
    </div>
  );
}
