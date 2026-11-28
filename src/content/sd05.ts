import type { Question } from '../data/types';
import { L, N, P, U, ch, lesson, meta, ty } from './kit';

const users = [U('u1', 6, 18), U('u2', 6, 50), U('u3', 6, 82)];
const lbNodes = (down = false) => [
  ...users,
  N('lb', 36, 50, 'Load Balancer', { icon: 'layers', color: 'green', on: true }),
  N('s1', 80, 15, 'Servidor 1', { icon: 'server' }),
  N('s2', 80, 50, 'Servidor 2', { icon: 'server', danger: down, sub: down ? 'fora do ar' : undefined }),
  N('s3', 80, 85, 'Servidor 3', { icon: 'server' }),
];
const usersLinks = [L('u1', 'lb'), L('u2', 'lb'), L('u3', 'lb')];

const lb = lesson('rede · load balancer', [
  {
    title: 'O problema',
    narration:
      'Um servidor tem limite. Para aguentar mais usuários, colocamos vários servidores iguais, a escala horizontal. Mas o usuário precisa de um único endereço. Quem distribui as requisições?',
    scene: {
      nodes: [...users, N('s1', 70, 50, 'Servidor', { icon: 'server', danger: true, sub: 'CPU 99%' })],
      links: [L('u1', 's1'), L('u2', 's1'), L('u3', 's1')],
      packets: [P('u1', 's1', 0, 700), P('u2', 's1', 200, 900), P('u3', 's1', 400, 1100)],
    },
  },
  {
    title: 'Distribuir',
    narration:
      'O load balancer fica na frente dos servidores. Ele recebe todas as requisições e distribui entre eles. No round robin, vai um para cada, em rodízio: servidor um, dois, três, um de novo.',
    scene: {
      nodes: lbNodes(),
      links: [...usersLinks, L('lb', 's1'), L('lb', 's2'), L('lb', 's3')],
      packets: [P('u1', 'lb', 0, 400), P('lb', 's1', 400, 800), P('u2', 'lb', 800, 1200), P('lb', 's2', 1200, 1600), P('u3', 'lb', 1600, 2000), P('lb', 's3', 2000, 2400)],
    },
  },
  {
    title: 'Health check',
    narration:
      'O balanceador faz health checks: de tempos em tempos chama um endpoint como barra health em cada servidor. Se um deixa de responder, ele sai da rotação, e o usuário nem percebe.',
    scene: {
      nodes: lbNodes(true),
      links: [...usersLinks, L('lb', 's1'), L('lb', 's2', { cut: true }), L('lb', 's3')],
      packets: [P('lb', 's1', 0, 500, { color: 'green', label: '/health' }), P('lb', 's3', 0, 500, { color: 'green', label: '/health' }), P('u2', 'lb', 900, 1300), P('lb', 's3', 1300, 1700)],
      callout: ['green', 'Servidor 2 falhou no health check e saiu da rotação.'],
    },
  },
  {
    title: 'L4 x L7',
    narration:
      'Balanceadores de camada quatro olham só IP e porta, e são muito rápidos. Os de camada sete entendem HTTP: podem rotear por caminho, como barra api ou barra imagens, por cabeçalho ou por cookie.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Camada 4 (TCP/UDP)', desc: 'Decide por IP e porta. Rápido e simples. Ex.: AWS NLB.', color: 'blue' },
        { title: 'Camada 7 (HTTP)', desc: 'Decide por URL, header, cookie. Ex.: Nginx, AWS ALB.', color: 'green' },
      ],
    },
  },
], [
  ch('Qual a função principal de um load balancer?', ['Distribuir requisições entre vários servidores', 'Guardar dados em cache', 'Traduzir domínios em IPs', 'Criptografar o banco'], 'Divide a carga e esconde os servidores atrás de um endereço.'),
  ty('Como se chama o algoritmo que distribui em rodízio, um para cada servidor? (em inglês)', ['round robin', 'round-robin', 'roundrobin'], 'Round robin.'),
  ch('Um balanceador que roteia /api para um grupo e /img para outro é de qual camada?', ['Camada 7', 'Camada 4', 'Camada 2', 'Camada 1'], 'Precisa entender HTTP.'),
]);

const avancado = lesson('rede · load balancer avançado', [
  {
    title: 'Algoritmos',
    narration:
      'Além do round robin, existem outros algoritmos. Weighted dá mais tráfego para máquinas mais fortes. Least connections manda para quem tem menos conexões abertas. IP hash prende o mesmo cliente ao mesmo servidor.',
    scene: {
      loop: 6000, cols: 2,
      cards: [
        { title: 'Round robin', desc: 'Rodízio simples.', color: 'green' },
        { title: 'Weighted', desc: 'Pesos pela capacidade.', color: 'blue' },
        { title: 'Least connections', desc: 'Para quem está mais livre.', color: 'purple' },
        { title: 'IP hash', desc: 'Mesmo cliente, mesmo servidor.', color: 'orange' },
      ],
    },
  },
  {
    title: 'Least conn',
    narration:
      'Veja o least connections: o servidor dois está com muitas conexões longas, então as novas requisições vão para os servidores um e três, que estão mais livres.',
    scene: {
      nodes: [U('u', 6, 50), N('lb', 34, 50, 'LB', { icon: 'layers', color: 'green', on: true, sub: 'least conn' }), N('s1', 80, 15, 'S1', { icon: 'server', sub: '3 conexões' }), N('s2', 80, 50, 'S2', { icon: 'server', sub: '41 conexões', danger: true }), N('s3', 80, 85, 'S3', { icon: 'server', sub: '5 conexões' })],
      links: [L('u', 'lb'), L('lb', 's1'), L('lb', 's2', { dim: true }), L('lb', 's3')],
      packets: [P('u', 'lb', 0, 400), P('lb', 's1', 400, 900), P('u', 'lb', 1000, 1400), P('lb', 's3', 1400, 1900)],
    },
  },
  {
    title: 'Sticky',
    narration:
      'Sticky sessions prendem um usuário a um servidor, por cookie, quando a sessão está na memória dele. Funciona, mas atrapalha o balanceamento. O ideal é deixar os servidores stateless e guardar a sessão no Redis.',
    scene: {
      nodes: [U('u', 9, 50, 'srv=2'), N('lb', 34, 50, 'LB', { icon: 'layers', color: 'green' }), N('s1', 80, 15, 'S1', { icon: 'server', dim: true }), N('s2', 80, 50, 'S2', { icon: 'server', on: true }), N('s3', 80, 85, 'S3', { icon: 'server', dim: true })],
      links: [L('u', 'lb'), L('lb', 's2', { color: 'orange' })],
      packets: [P('u', 'lb', 0, 500), P('lb', 's2', 500, 1000), P('u', 'lb', 1300, 1800), P('lb', 's2', 1800, 2300)],
    },
  },
  {
    title: 'Redundância',
    narration:
      'O próprio balanceador não pode ser ponto único de falha. Usamos dois, em ativo e passivo, compartilhando um IP virtual. Se o ativo cai, o passivo assume em segundos. Na nuvem, o serviço gerenciado já faz isso.',
    scene: {
      nodes: [U('u', 6, 50), N('lb1', 40, 28, 'LB ativo', { icon: 'layers', color: 'green', danger: true, sub: 'caiu' }), N('lb2', 40, 75, 'LB passivo', { icon: 'layers', color: 'green', on: true, sub: 'assumiu o IP' }), N('s', 85, 50, 'Servidores', { icon: 'server' })],
      links: [L('u', 'lb1', { cut: true }), L('u', 'lb2'), L('lb2', 's'), L('lb1', 'lb2', { dashed: true, label: 'heartbeat' })],
      packets: [P('u', 'lb2', 0, 700), P('lb2', 's', 700, 1300)],
    },
  },
], [
  ty('Qual algoritmo envia a requisição para o servidor com menos conexões ativas? (em inglês)', ['least connections', 'least connection', 'least-connections', 'leastconn'], 'Least connections.'),
  ch('Qual o problema das sticky sessions?', ['Desequilibram a carga e quebram se o servidor cair', 'São inseguras por natureza', 'Não funcionam com HTTP', 'Deixam o banco mais lento'], 'O usuário fica preso a uma máquina.'),
  ch('Como evitar que o load balancer seja ponto único de falha?', ['Ter um par ativo/passivo com IP virtual (ou serviço gerenciado)', 'Usar um servidor maior', 'Desligar o health check', 'Colocar cache na frente'], 'Redundância também no balanceador.'),
]);

export const sd05Lessons = [
  meta('load-balancer', 'Load Balancer', 'Distribui requisições entre servidores.', lb),
  meta('load-balancer-avancado', 'Load Balancer – Aula avançada', 'Algoritmos, health checks e tolerância a falhas.', avancado),
];

export const sd05Challenge: Question[] = [
  ch('Você tem servidores com capacidades diferentes (8 e 32 CPUs). Qual algoritmo?', ['Weighted round robin', 'Round robin simples', 'IP hash', 'Aleatório'], 'Pesos proporcionais à capacidade.'),
  ty('Endpoint comum chamado pelo LB para saber se o servidor está vivo:', ['/health', 'health', '/healthz', 'healthz', '/health-check'], '/health (ou /healthz).', { terminal: true }),
  ch('Para escalar horizontalmente sem sticky sessions, onde guardar a sessão?', ['Em um store compartilhado, como Redis', 'Na memória de cada servidor', 'No load balancer', 'No DNS'], 'Servidores stateless, sessão centralizada.'),
  ch('Qual balanceador consegue rotear por caminho da URL?', ['L7', 'L4', 'L3', 'Qualquer um'], 'Só L7 entende HTTP.'),
];
