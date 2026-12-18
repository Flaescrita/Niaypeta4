import { useState } from 'react';
import paperImg from '../assets/cincopalavras.webp';
import bagImg from '../assets/saquinhoteste.webp';
import { submitWords } from '../firebase/words';
import type { WithId } from '../hooks/useRoomData';
import type { UserDoc } from '../types';

interface Props {
  roomId: string;
  uid: string;
  users: WithId<UserDoc>[];
  hasSubmitted: boolean;
}

const WORD_COUNT = 5;

export function WordSubmissionPage({ roomId, uid, users, hasSubmitted }: Props) {
  const [words, setWords] = useState<string[]>(Array(WORD_COUNT).fill(''));
  const [flying, setFlying] = useState(false);
  const [bounce, setBounce] = useState(false);
  const [error, setError] = useState('');

  const pendingCount = users.filter((u) => !u.data.hasSubmittedWords).length;

  async function handleGuardar() {
    if (words.some((w) => !w.trim())) {
      setError('Preenche as 5 palavras antes de guardar.');
      return;
    }
    setError('');
    setFlying(true);
    window.setTimeout(() => setBounce(true), 550);
    window.setTimeout(() => setBounce(false), 1050);

    window.setTimeout(async () => {
      try {
        await submitWords(roomId, uid, words);
      } catch (err) {
        console.error(err);
        setError('Não deu pra guardar as palavras. Tenta de novo.');
        setFlying(false);
      }
    }, 750);
  }

  return (
    <div className="stack">
      <div className="progress-badge">
        {pendingCount}/{users.length} faltando guardar
      </div>

      <div className="card bag-target-wrapper">
        <div className={`bag-target ${bounce ? 'bounce' : ''}`}>
          <img src={bagImg} alt="Saquinho de sorteio" />
        </div>

        {hasSubmitted ? (
          <p className="center-text muted">
            Suas palavras já estão guardadas! Aguardando o resto da galera terminar...
          </p>
        ) : (
          <>
            <h2 className="center-text" style={{ marginBottom: 4 }}>
              Escreva suas 5 palavras
            </h2>
            <p className="muted center-text" style={{ marginBottom: 16 }}>
              Elas vão para o saco comum e podem ser sorteadas para qualquer grupo.
            </p>

            <div className="words-grid">
              {words.map((word, i) => (
                <div key={i} className={`paper-slot ${flying ? 'flying' : ''}`} style={{ ['--fly-rot' as string]: `${(i - 2) * 12}deg`, ['--fly-x' as string]: `${(i - 2) * 24}px` }}>
                  <img src={paperImg} alt="" />
                  <input
                    value={word}
                    disabled={flying}
                    maxLength={40}
                    placeholder={`Palavra ${i + 1}`}
                    onChange={(e) => {
                      const next = [...words];
                      next[i] = e.target.value;
                      setWords(next);
                    }}
                  />
                </div>
              ))}
            </div>

            {error && <p className="error-text center-text">{error}</p>}

            <button className="btn btn-block" disabled={flying} onClick={handleGuardar}>
              {flying ? 'Guardando...' : 'Guardar'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
