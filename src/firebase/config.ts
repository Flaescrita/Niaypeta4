import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, type User } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

/**
 * Espera o Firebase terminar de checar se já existe uma sessão anônima
 * restaurada (armazenada localmente) antes de decidir se precisa criar uma
 * nova. Usar `onAuthStateChanged` direto pra isso é uma armadilha: o
 * primeiro disparo às vezes chega com `user === null` só porque a
 * restauração do IndexedDB ainda não terminou, e chamar
 * `signInAnonymously()` nesse momento cria um usuário novo de verdade,
 * descartando a sessão antiga silenciosamente — foi exatamente isso que
 * fazia o usuário perder a identidade (e o status de host) ao recarregar a
 * página no meio de uma sala. `authStateReady()` garante que a checagem da
 * sessão persistida já terminou antes de olhar `auth.currentUser`.
 */
let anonymousUserPromise: Promise<User> | null = null;

/**
 * Memoizado: em StrictMode (dev) o efeito que chama esta função dispara duas
 * vezes ao montar. Sem esse cache, cada chamada faz sua própria checagem de
 * `authStateReady`/`signInAnonymously` em paralelo, e como nenhuma delas via
 * `auth.currentUser` já preenchido pela outra, as duas criavam usuários
 * anônimos diferentes — a segunda a resolver "vencia" e sobrescrevia o uid,
 * que podia não ser o mesmo uid usado para criar a sala minutos/segundos
 * antes, fazendo o host deixar de ser reconhecido como host.
 */
export function waitForAnonymousUser(): Promise<User> {
  if (!anonymousUserPromise) {
    anonymousUserPromise = (async () => {
      await auth.authStateReady();
      if (auth.currentUser) return auth.currentUser;
      const credential = await signInAnonymously(auth);
      return credential.user;
    })();
  }
  return anonymousUserPromise;
}
