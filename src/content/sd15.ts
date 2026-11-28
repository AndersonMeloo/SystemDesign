import type { Question } from '../data/types';
import { DB, L, N, P, U, ch, lesson, meta, ty } from './kit';

const p1 = lesson('arquitetura · monolito x micro', [
  {
    title: 'Monolito',
    narration:
      'No monolito, todo o sistema é uma única aplicação: usuários, catálogo, pedidos e pagamentos no mesmo código, publicados juntos, geralmente com um único banco. Chamadas entre módulos são chamadas de função, rápidas e simples.',
    scene: {
      nodes: [U('u', 8, 50), N('m', 50, 50, 'Monolito', { icon: 'server', w: 170, sub: 'usuários · catálogo · pedidos · pagamentos' }), DB('db', 90, 50, 'banco')],
      links: [L('u', 'm'), L('m', 'db')],
      packets: [P('u', 'm', 0, 600), P('m', 'db', 700, 1200, { color: 'blue' })],
      h: 220,
    },
  },
  {
    title: 'Microserviços',
    narration:
      'Nos microserviços, cada domínio vira um serviço independente, com seu próprio banco e seu próprio deploy. Eles conversam pela rede, por HTTP, gRPC ou eventos.',
    scene: {
      h: 300,
      nodes: [U('u', 6, 50), N('gw', 28, 50, 'Gateway', { icon: 'layers', color: 'cyan' }), N('a', 58, 15, 'usuários', { icon: 'server' }), N('b', 58, 50, 'catálogo', { icon: 'server' }), N('c', 58, 85, 'pedidos', { icon: 'server' }), DB('da', 88, 15, 'db', { w: 40 }), DB('db', 88, 50, 'db', { w: 40 }), DB('dc', 88, 85, 'db', { w: 40 })],
      links: [L('u', 'gw'), L('gw', 'a'), L('gw', 'b'), L('gw', 'c'), L('a', 'da'), L('b', 'db'), L('c', 'dc'), L('c', 'a', { dashed: true })],
      packets: [P('gw', 'a', 0, 500), P('gw', 'b', 300, 800), P('gw', 'c', 600, 1100), P('c', 'a', 1200, 1700, { color: 'purple', label: 'rede' })],
    },
  },
  {
    title: 'Independência',
    narration:
      'A grande promessa dos microserviços é independência: cada time publica o seu serviço quando quiser, escala só o que precisa e pode até usar outra tecnologia. Se o catálogo cai, o login continua funcionando.',
    scene: {
      nodes: [N('a', 20, 50, 'usuários', { icon: 'server', on: true, sub: 'v12' }), N('b', 50, 50, 'catálogo', { icon: 'server', danger: true, sub: 'fora' }), N('c', 80, 50, 'pedidos', { icon: 'server', on: true, sub: 'v31 · 8 instâncias' })],
      h: 180,
      callout: ['green', 'Falha isolada, deploy e escala independentes.'],
    },
  },
], [
  ch('O que caracteriza um monolito?', ['Uma única aplicação publicada como um todo', 'Vários serviços com bancos próprios', 'Um sistema sem banco', 'Uma arquitetura serverless'], 'Um deploy, um código.'),
  ch('Como microserviços se comunicam?', ['Pela rede: HTTP, gRPC ou eventos', 'Por chamadas de função no mesmo processo', 'Compartilhando variáveis globais', 'Só pelo banco compartilhado'], 'Toda chamada atravessa a rede.'),
  ch('Qual afirmação é verdadeira sobre microserviços?', ['Cada serviço pode ser publicado e escalado separadamente', 'Todos precisam ser publicados juntos', 'Devem compartilhar o mesmo banco', 'Não podem usar filas'], 'Independência é o objetivo.'),
]);

const p2 = lesson('arquitetura · prós e contras', [
  {
    title: 'Prós do monolito',
    narration:
      'O monolito é simples de desenvolver, testar e depurar. Uma transação ACID cobre tudo, não há latência de rede entre módulos, e um único deploy põe tudo no ar. Para times pequenos, é muito produtivo.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'Simples', desc: 'Um repositório, um deploy.', color: 'green' },
        { title: 'Transações', desc: 'ACID em tudo.', color: 'blue' },
        { title: 'Rápido', desc: 'Sem salto de rede.', color: 'yellow' },
        { title: 'Depurar', desc: 'Um stack trace só.', color: 'purple' },
      ],
    },
  },
  {
    title: 'Contras do monolito',
    narration:
      'Com o crescimento, o monolito sofre: builds lentos, deploys arriscados porque qualquer mudança publica tudo, muitos times pisando no mesmo código, e para escalar uma parte é preciso escalar o sistema inteiro.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'Deploy arriscado', desc: 'Tudo vai junto.', color: 'red' },
        { title: 'Escala inteira', desc: 'Não escala só uma parte.', color: 'orange' },
        { title: 'Times colidem', desc: 'Conflitos no mesmo código.', color: 'yellow' },
        { title: 'Build lento', desc: 'Base de código enorme.', color: 'gray' },
      ],
    },
  },
  {
    title: 'Custos dos micro',
    narration:
      'Os microserviços trazem seus próprios custos: falhas de rede, latência, dados distribuídos sem transação, sagas, observabilidade com tracing, versionamento de APIs e muito mais infraestrutura para operar.',
    scene: {
      code: { title: 'o que vem junto', lines: ['! timeouts, retries e circuit breakers', '! consistência eventual e sagas', '! tracing distribuído para achar erros', '! versionamento de contratos entre serviços', '! CI/CD, monitoramento e alertas por serviço'] },
    },
  },
], [
  ch('Qual é uma vantagem do monolito?', ['Transações ACID simples cobrindo todo o sistema', 'Escalar cada parte separadamente', 'Deploys independentes por time', 'Isolamento de falhas'], 'Um banco, uma transação.'),
  ch('Qual é um custo típico dos microserviços?', ['Consistência de dados distribuída e operação complexa', 'Builds gigantes', 'Um único ponto de deploy', 'Impossível escalar'], 'Sistemas distribuídos são difíceis.'),
  ty('Padrão que interrompe chamadas a um serviço que está falhando, para não piorar a situação (circuit …)', ['breaker', 'circuit breaker'], 'Circuit breaker.'),
]);

const p3 = lesson('arquitetura · decidir', [
  {
    title: 'Comece simples',
    narration:
      'A recomendação mais comum: comece com um monolito modular, com módulos bem separados por domínio dentro da mesma aplicação. Você ganha velocidade agora e deixa fácil separar depois.',
    scene: {
      nodes: [N('m', 50, 50, 'Monolito modular', { icon: 'layers', w: 220, sub: '[usuários] [catálogo] [pedidos] [pagamentos]' })],
      h: 160,
      callout: ['green', 'Fronteiras claras dentro de um só deploy.'],
    },
  },
  {
    title: 'Quando separar',
    narration:
      'Separe um serviço quando houver um motivo concreto: um time grande que precisa de autonomia, uma parte com carga muito diferente, ou requisitos distintos de segurança ou tecnologia. A lei de Conway lembra: a arquitetura tende a espelhar a organização dos times.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'Times', desc: 'Vários times no mesmo código.', color: 'blue' },
        { title: 'Escala', desc: 'Uma parte com carga 100×.', color: 'orange' },
        { title: 'Ritmo', desc: 'Partes com deploys muito diferentes.', color: 'green' },
        { title: 'Isolamento', desc: 'Segurança ou falha isolada.', color: 'red' },
      ],
    },
  },
  {
    title: 'Strangler fig',
    narration:
      'Para migrar sem parar tudo, use o padrão strangler fig: coloque um roteador na frente e mova uma funcionalidade por vez para o novo serviço. Aos poucos o monolito encolhe, até poder ser desligado.',
    scene: {
      nodes: [U('u', 6, 50), N('r', 32, 50, 'Roteador', { icon: 'layers', color: 'cyan' }), N('m', 72, 25, 'Monolito', { icon: 'server', sub: 'encolhendo' }), N('n', 72, 78, 'pagamentos-svc', { icon: 'server', color: 'green', on: true, sub: 'novo' })],
      links: [L('u', 'r'), L('r', 'm', { label: '/*' }), L('r', 'n', { color: 'green', label: '/pagamentos' })],
      packets: [P('u', 'r', 0, 500), P('r', 'm', 500, 1000), P('u', 'r', 1200, 1700), P('r', 'n', 1700, 2200, { color: 'green' })],
    },
  },
], [
  ch('Startup com 4 desenvolvedores começando um produto. Melhor ponto de partida?', ['Monolito modular', '30 microserviços', 'Service mesh completo', 'Um serviço por tabela'], 'Velocidade agora, separação possível depois.'),
  ty('Padrão para migrar gradualmente de um monolito para serviços (strangler …)', ['fig', 'strangler fig'], 'Strangler fig.'),
  ch('O que diz a lei de Conway?', ['A arquitetura tende a espelhar a estrutura de comunicação dos times', 'Todo sistema deve ser distribuído', 'Microserviços são sempre mais rápidos', 'Monolitos não escalam'], 'Organização molda o design.'),
]);

export const sd15Lessons = [
  meta('micro-1', 'Microserviços e Monolitos – Parte 1', 'Sistema único vs. serviços independentes.', p1),
  meta('micro-2', 'Microserviços e Monolitos – Parte 2', 'Vantagens e custos de cada um.', p2),
  meta('micro-3', 'Microserviços e Monolitos – Parte 3', 'Como decidir para o seu projeto.', p3),
];

export const sd15Challenge: Question[] = [
  ch('Só o módulo de busca recebe 100× mais tráfego que o resto. Motivo válido para…', ['Extrair a busca como serviço separado', 'Reescrever tudo em microserviços', 'Duplicar o monolito inteiro 100×', 'Remover a busca'], 'Separar pelo motivo concreto.'),
  ch('Qual NÃO é vantagem dos microserviços?', ['Transações ACID simples entre domínios', 'Deploy independente', 'Escala por serviço', 'Isolamento de falhas'], 'Isso é vantagem do monolito.'),
  ty('Nome do padrão de migração gradual com um roteador na frente do monolito:', ['strangler fig', 'strangler'], 'Strangler fig.'),
];
