# 🐸 Sapo Verde

Jogo de festa multiplayer em tempo real: descrição facilitada, descrição
limitada e mímica, jogado em grupos (ou sozinho) dentro de uma sala.

Stack: React + Vite + TypeScript, Firebase (Auth anônimo + Firestore) como
backend em tempo real, deploy estático no Netlify.

## Rodando localmente

### 1. Criar o projeto Firebase

1. Acesse https://console.firebase.google.com e crie um projeto novo.
2. Em **Build → Authentication → Sign-in method**, habilite o provedor
   **Anônimo**.
3. Em **Build → Firestore Database**, crie o banco (modo produção).
4. Em **Configurações do projeto → Geral → Seus apps**, crie um app da Web e
   copie as credenciais (`apiKey`, `authDomain`, `projectId`, etc).

### 2. Configurar variáveis de ambiente

Copie `.env.example` para `.env` e preencha com as credenciais do passo
anterior:

```
cp .env.example .env
```

### 3. Publicar as regras e índices do Firestore

Com a [Firebase CLI](https://firebase.google.com/docs/cli) instalada e
logada (`firebase login`):

```
firebase deploy --only firestore --project SEU_PROJECT_ID
```

Isso sobe `firestore.rules` (regras de segurança) e `firestore.indexes.json`
(índice necessário para a consulta do Hall da Fama por sala).

### 4. Instalar dependências e rodar

```
npm install
npm run dev
```

## Deploy no Netlify

O repositório já tem um `netlify.toml` configurado (`npm run build`,
publica `dist/`, com redirect de SPA). Ao conectar o repositório no
Netlify:

1. Configure as mesmas variáveis de ambiente do `.env` em
   **Site settings → Environment variables**.
2. O Netlify builda e publica automaticamente a cada push.

## Como o jogo funciona

- Login sem senha: nome + número da sala. O primeiro a entrar numa sala é o
  host e escolhe (e ordena, por drag-and-drop) os modos de jogo.
- Cada participante escolhe entrar num grupo, criar um grupo (com nome) ou
  jogar sozinho.
- Qualquer um pode iniciar o jogo quando todos tiverem escolhido grupo.
- Cada jogador escreve 5 palavras, que vão para um saco compartilhado.
- O jogo roda uma rodada por modo escolhido. Em cada rodada, os grupos se
  revezam: o sistema sorteia um integrante do grupo da vez, ele clica em
  "Sortear Palavra" e tem 1 minuto para a equipe acertar o máximo de
  palavras (Acertei = ponto e sai do saco; Passei = volta pro saco). Quando
  o tempo acaba, a palavra em jogo volta pro saco e a vez passa ao próximo
  grupo. A rodada acaba quando o saco esvazia.
- A ordem dos grupos gira a cada rodada (o último vira o primeiro).
- Ao final da última rodada, o resultado (grupo, integrantes e pontuação
  total das 3 rodadas) é gravado permanentemente no Hall da Fama, e os
  dados temporários da sala (nomes, grupos, palavras) são apagados —
  liberando o número da sala para uma futura partida.

## Estrutura

```
src/
  firebase/    # config + camada de acesso ao Firestore (rooms, groups, words, game)
  lib/         # lógica pura (rotação de grupos/jogadores, sorteio)
  contexts/    # sessão (auth anônimo + nome/sala) e tema (claro/escuro)
  hooks/       # listeners em tempo real (useRoomData, useTurnTimer, useHallOfFame)
  pages/       # telas (login, lobby, escrever palavras, rodada, ranking, hall da fama)
  components/  # peças de UI reutilizáveis (seletor de modos, grupo, tema)
```
