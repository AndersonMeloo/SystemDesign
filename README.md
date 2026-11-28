# System Design

Site de estudo de System Design: 17 módulos, aulas animadas e narradas por voz (pt-BR), com exercícios que bloqueiam o avanço até você acertar.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/ (site estático, pode subir na Vercel/Netlify)
```

Use o Edge ou o Chrome: eles têm as melhores vozes em português (no Edge, "Francisca Online (Natural)").

## Como funciona

- **Aula** = etapas (`steps`) com narração + um componente `Stage` que anima conforme a etapa.
- **Voz**: Web Speech API, frase a frase, com legenda destacando a frase atual. Tem pausa, velocidade e modo "só texto".
- **Exercícios**: `choice` (a 1ª opção é a correta; a ordem é embaralhada na tela) ou `type` (resposta digitada/comando).
- **Bloqueio**: todos os módulos ficam abertos; dentro de cada um, a aula N só abre depois dos exercícios da aula N-1, e o desafio final abre depois de todas as aulas.
- O progresso fica no `localStorage` do navegador.

## Editar ou criar aulas

Cada módulo é um arquivo em `src/content/sdXX.ts`. Uma aula é uma lista de etapas, e cada etapa tem um texto narrado e uma **cena declarativa**:

```ts
lesson('banco · sharding', [
  {
    title: 'Sharding',
    narration: 'Sharding divide os dados entre vários bancos…',
    scene: {
      nodes: [U('u1', 12, 12), DB('s0', 12, 55, 'shard 0', { color: 'purple' })], // x, y em %
      links: [L('u1', 's0')],
      packets: [P('u1', 's0', 0, 700)],          // pacote animado de 0 a 700 ms
      cards: [{ title: 'ACID', desc: '…' }],      // cards que se revezam no destaque
      code: { title: 'SQL', lines: ['> GET /x', '< 200 OK'] }, // terminal digitando
      meters: [{ label: 'CPU do banco', value: 94 }],
      callout: ['red', 'texto de destaque'],
    },
  },
], [ch('pergunta?', ['correta', 'errada', …], 'explicação'), ty('pergunta?', ['resposta'], 'explicação')]);
```

Nós com o mesmo `id` em etapas seguidas deslizam para a nova posição. Helpers: `N` (caixa), `U` (usuário), `DB` (cilindro), `C` (chip), `T` (texto), `L` (ligação), `P` (pacote).
O módulo SD04 usa, além disso, o simulador de filas `<QueueSim cfg={...} />` e cenas roteirizadas em `src/viz/scenes.tsx`.

## Estrutura

```
src/
  content/          aulas dos 17 módulos (sd01.ts … sd17.ts, sd04/)
  data/             catálogo dos 17 módulos e tipos
  viz/              motor de cenas (Scene.tsx), kit visual, simulador de fila
  components/       Quiz, palco com stepper, configurações
  pages/            Home, Módulo, Aula, Desafio
  lib/              voz, progresso, rotas
```
