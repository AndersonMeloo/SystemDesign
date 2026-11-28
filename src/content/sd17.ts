import type { Question } from '../data/types';
import { L, N, P, U, ch, lesson, meta, ty } from './kit';

const deploys = lesson('entrega · deploys', [
  {
    title: 'Pipeline',
    narration:
      'Um deploy seguro começa no pipeline de CI e CD. A cada commit: build, testes automáticos, análise de segurança, e só então a imagem é publicada e entregue nos ambientes de teste e produção.',
    scene: {
      loop: 6000,
      nodes: [N('c', 8, 50, 'commit', { icon: 'terminal' }), N('b', 28, 50, 'build', { icon: 'cpu', color: 'blue' }), N('t', 48, 50, 'testes', { icon: 'check', color: 'green' }), N('s', 68, 50, 'staging', { icon: 'server', color: 'yellow' }), N('p', 90, 50, 'produção', { icon: 'server', color: 'pink' })],
      links: [L('c', 'b'), L('b', 't'), L('t', 's'), L('s', 'p')],
      packets: [P('c', 'b', 0, 800), P('b', 't', 1200, 2000, { color: 'blue' }), P('t', 's', 2400, 3200, { color: 'green' }), P('s', 'p', 3600, 4400, { color: 'yellow' })],
      h: 180,
    },
  },
  {
    title: 'Rolling',
    narration:
      'No rolling deploy, as instâncias são trocadas aos poucos: uma sai, a nova versão entra, passa no health check, e só então a próxima é trocada. O sistema nunca sai do ar, mas por um tempo as duas versões convivem.',
    scene: {
      nodes: [N('lb', 15, 50, 'LB', { icon: 'layers', color: 'green' }), N('a', 70, 15, 'v2', { icon: 'server', color: 'green', on: true }), N('b', 70, 50, 'v2', { icon: 'server', color: 'green', on: true }), N('c', 70, 85, 'v1 → v2', { icon: 'refresh', color: 'yellow', sub: 'atualizando' })],
      links: [L('lb', 'a'), L('lb', 'b'), L('lb', 'c', { dim: true })],
      packets: [P('lb', 'a', 0, 600, { color: 'green' }), P('lb', 'b', 600, 1200, { color: 'green' })],
    },
  },
  {
    title: 'Rollback e flags',
    narration:
      'Dois cintos de segurança. Rollback: voltar rapidamente para a versão anterior se as métricas piorarem. E feature flags: o código novo vai para produção desligado, e a funcionalidade é ativada depois, para alguns usuários, sem novo deploy.',
    scene: {
      code: { title: 'feature flag', lines: ['if (flags.isOn("novo-checkout", usuario)) {', '  return novoCheckout()', '}', 'return checkoutAntigo()', '# ligar para 5% dos usuários sem novo deploy'] },
    },
  },
], [
  ch('O que acontece em um rolling deploy?', ['As instâncias são atualizadas aos poucos, sem derrubar o sistema', 'Tudo é desligado e religado', 'Só o banco é atualizado', 'O DNS é trocado'], 'Troca gradual.'),
  ty('Técnica para ativar uma funcionalidade sem novo deploy (feature …)', ['flag', 'flags', 'feature flag', 'feature toggle', 'toggle'], 'Feature flag.'),
  ch('As métricas pioraram logo após o deploy. Primeira ação?', ['Rollback para a versão anterior', 'Esperar o fim de semana', 'Apagar os logs', 'Aumentar o TTL do DNS'], 'Restaure primeiro, investigue depois.'),
]);

const deploys2 = lesson('entrega · estratégias', [
  {
    title: 'Blue-green',
    narration:
      'No blue-green existem dois ambientes completos. O azul atende os usuários; o verde recebe a nova versão e é testado. Quando está tudo certo, o balanceador troca todo o tráfego de uma vez. Se der problema, volta para o azul em segundos.',
    scene: {
      nodes: [U('u', 8, 50), N('lb', 35, 50, 'LB', { icon: 'layers', color: 'green', on: true }), N('b', 78, 22, 'Blue · v1', { icon: 'server', color: 'blue', dim: true, sub: 'standby' }), N('g', 78, 78, 'Green · v2', { icon: 'server', color: 'green', on: true, sub: '100% do tráfego' })],
      links: [L('u', 'lb'), L('lb', 'b', { dim: true }), L('lb', 'g', { color: 'green' })],
      packets: [P('u', 'lb', 0, 500), P('lb', 'g', 500, 1000, { color: 'green' }), P('u', 'lb', 1200, 1700), P('lb', 'g', 1700, 2200, { color: 'green' })],
    },
  },
  {
    title: 'Canary',
    narration:
      'No canary, a nova versão recebe primeiro uma fatia pequena do tráfego, como cinco por cento. Se erros e latência continuam bons, a fatia aumenta: vinte e cinco, cinquenta, cem por cento. Se piorar, só uma pequena parte dos usuários foi afetada.',
    scene: {
      pills: [{ text: 'v2 canary 5%', tone: 'yellow' }, { text: 'erros 0,1%', tone: 'green' }, { text: 'p99 120 ms', tone: 'green' }],
      nodes: [U('u', 8, 50), N('lb', 35, 50, 'LB', { icon: 'layers', color: 'green', on: true }), N('v1', 78, 22, 'v1', { icon: 'server', color: 'blue', sub: '95%' }), N('v2', 78, 78, 'v2', { icon: 'server', color: 'yellow', sub: '5%' })],
      links: [L('u', 'lb'), L('lb', 'v1', { color: 'blue' }), L('lb', 'v2', { color: 'yellow', dashed: true })],
      packets: [P('lb', 'v1', 0, 500, { color: 'blue' }), P('lb', 'v1', 400, 900, { color: 'blue' }), P('lb', 'v1', 800, 1300, { color: 'blue' }), P('lb', 'v2', 1200, 1700, { color: 'yellow' }), P('lb', 'v1', 1600, 2100, { color: 'blue' })],
    },
  },
  {
    title: 'Comparar',
    narration:
      'Blue-green dá troca e rollback instantâneos, mas custa o dobro de infraestrutura durante o deploy. Canary expõe pouca gente ao risco e usa métricas reais, mas exige boa observabilidade. Os dois precisam de cuidado com migrações de banco compatíveis.',
    scene: {
      cols: 3, hi: -1,
      cards: [
        { title: 'Rolling', desc: 'Barato e simples. Versões convivem; rollback mais lento.', color: 'yellow' },
        { title: 'Blue-green', desc: 'Troca e volta instantâneas. Dobro de infraestrutura.', color: 'blue' },
        { title: 'Canary', desc: 'Risco limitado e medido. Exige métricas e automação.', color: 'green' },
      ],
    },
  },
], [
  ch('Qual estratégia troca 100% do tráfego de uma vez entre dois ambientes completos?', ['Blue-green', 'Canary', 'Rolling', 'Recreate parcial'], 'Azul ↔ verde.'),
  ch('Qual estratégia libera a versão nova para 5% dos usuários primeiro?', ['Canary', 'Blue-green', 'Rolling', 'Big bang'], 'O canário na mina.'),
  ty('Qual a principal desvantagem do blue-green? (uma palavra: o dobro de …)', ['infraestrutura', 'infra', 'custo', 'recursos', 'servidores'], 'Dois ambientes completos.'),
]);

export const sd17Lessons = [
  meta('deploys', 'Deploys', 'Publicar novas versões com segurança.', deploys),
  meta('deploys-2', 'Deploys – Parte 2', 'Estratégias blue-green e canary.', deploys2),
];

export const sd17Challenge: Question[] = [
  ch('Você quer testar a v2 com tráfego real e limitar o impacto se der erro. Estratégia?', ['Canary', 'Blue-green com troca total imediata', 'Desligar tudo e subir v2', 'Nenhuma'], 'Exposição gradual.'),
  ch('Precisa de rollback em segundos e tem orçamento para duplicar o ambiente. Estratégia?', ['Blue-green', 'Rolling', 'Canary manual por semanas', 'FTP'], 'Volta o LB para o azul.'),
  ty('Ferramenta de código que liga uma funcionalidade para parte dos usuários sem deploy:', ['feature flag', 'feature flags', 'feature toggle'], 'Feature flag.'),
];
