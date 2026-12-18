import { useEffect, useRef, useState } from 'react';
import { endTurnOnTimeout } from '../firebase/game';

const RETRY_COOLDOWN_MS = 3000;

/**
 * Conta o tempo restante do turno atual e, quando zera, pede ao backend
 * para encerrar o turno (a operação é idempotente, então não tem problema
 * se mais de um cliente chamar ao mesmo tempo). Sem essa trava, o polling a
 * cada 250ms dispararia a mesma chamada repetidas vezes por segundo mesmo
 * enquanto a tentativa anterior ainda não voltou, gerando uma enxurrada de
 * transações concorrentes brigando pelo mesmo documento (erros
 * failed-precondition em cascata). Agora só tenta de novo depois de um
 * tempo de segurança, e só se o turno realmente não tiver avançado ainda.
 */
export function useTurnTimer(roomId: string, turnEndsAt: number | null): number {
  const [remainingMs, setRemainingMs] = useState(() => (turnEndsAt ? turnEndsAt - Date.now() : 0));
  const lastAttemptAt = useRef<number | null>(null);

  useEffect(() => {
    lastAttemptAt.current = null;

    if (!turnEndsAt) {
      setRemainingMs(0);
      return;
    }

    const tick = () => {
      const remaining = turnEndsAt - Date.now();
      setRemainingMs(Math.max(0, remaining));
      if (remaining <= 0) {
        const now = Date.now();
        if (lastAttemptAt.current === null || now - lastAttemptAt.current >= RETRY_COOLDOWN_MS) {
          lastAttemptAt.current = now;
          endTurnOnTimeout(roomId).catch(() => undefined);
        }
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [roomId, turnEndsAt]);

  return remainingMs;
}
