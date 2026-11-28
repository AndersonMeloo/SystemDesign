import type { Question } from '../data/types';
import { C, L, N, P, U, ch, lesson, meta, ty } from './kit';

const svc = [N('us', 85, 15, 'users-svc', { icon: 'server', color: 'blue' }), N('or', 85, 50, 'orders-svc', { icon: 'server', color: 'green' }), N('pa', 85, 85, 'payments-svc', { icon: 'server', color: 'purple' })];

const gateway = lesson('arquitetura · gateway', [
  {
    title: 'Sem gateway',
    narration:
      'Com vários microserviços, o aplicativo teria que conhecer o endereço de cada um, e cada serviço repetiria autenticação, limites e logs. Qualquer mudança interna quebraria os clientes.',
    scene: {
      nodes: [U('web', 8, 30, 'web'), U('app', 8, 75, 'app'), ...svc],
      links: [L('web', 'us'), L('web', 'or'), L('web', 'pa'), L('app', 'us'), L('app', 'or'), L('app', 'pa')],
      packets: [P('web', 'us', 0, 800), P('app', 'pa', 300, 1100), P('web', 'or', 600, 1400)],
      callout: ['red', 'Clientes acoplados a todos os serviços.'],
    },
  },
  {
    title: 'Porta única',
    narration:
      'O API Gateway é a porta de entrada única. O cliente chama sempre o mesmo endereço, e o gateway roteia: barra users vai para o serviço de usuários, barra orders para o de pedidos.',
    scene: {
      nodes: [U('web', 6, 30, 'web'), U('app', 6, 75, 'app'), N('gw', 40, 50, 'API Gateway', { icon: 'layers', color: 'cyan', on: true }), ...svc],
      links: [L('web', 'gw'), L('app', 'gw'), L('gw', 'us', { label: '/users' }), L('gw', 'or', { label: '/orders' }), L('gw', 'pa', { label: '/payments' })],
      packets: [P('web', 'gw', 0, 500), P('gw', 'us', 500, 1000, { color: 'blue' }), P('app', 'gw', 1100, 1600), P('gw', 'or', 1600, 2100, { color: 'green' })],
    },
  },
  {
    title: 'Responsabilidades',
    narration:
      'Tudo que é comum fica no gateway: autenticação, rate limit, terminação de TLS, logs, métricas e até transformação de respostas. Os serviços ficam focados no negócio.',
    scene: {
      loop: 6000, cols: 3,
      cards: [
        { title: 'Autenticação', desc: 'Valida o token antes de tudo.', color: 'pink' },
        { title: 'Rate limit', desc: 'Protege contra abuso.', color: 'red' },
        { title: 'Roteamento', desc: 'Caminho → serviço.', color: 'cyan' },
        { title: 'TLS', desc: 'HTTPS termina aqui.', color: 'green' },
        { title: 'Observabilidade', desc: 'Logs e métricas centralizados.', color: 'yellow' },
        { title: 'Agregação', desc: 'Junta respostas de vários serviços.', color: 'purple' },
      ],
    },
  },
  {
    title: 'Cuidados',
    narration:
      'O gateway vira peça crítica: precisa de várias instâncias atrás de um balanceador. E não coloque regra de negócio nele, senão ele vira um monólito escondido. Exemplos: Kong, AWS API Gateway, Apigee.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Gateway x Load Balancer', desc: 'O LB só distribui tráfego. O gateway entende a API: rotas, auth, limites.', color: 'cyan' },
        { title: 'Armadilha', desc: 'Lógica de negócio no gateway = acoplamento e gargalo.', color: 'red' },
      ],
    },
  },
], [
  ch('O que o API Gateway resolve?', ['Ponto de entrada único que roteia e aplica regras comuns', 'Armazenar arquivos grandes', 'Replicar o banco de dados', 'Traduzir domínios em IP'], 'Uma porta só para os clientes.'),
  ch('Qual destas responsabilidades NÃO deveria ficar no gateway?', ['Regra de negócio, como cálculo de frete', 'Autenticação', 'Rate limit', 'Roteamento por caminho'], 'Negócio fica nos serviços.'),
  ty('Para qual serviço o gateway deve rotear GET /orders/15? (nome do serviço da animação)', ['orders-svc', 'orders', 'orders svc'], 'orders-svc.'),
]);

const bucket = (n: number) => Array.from({ length: 5 }, (_, i) => C(`t${i}`, 46 + i * 6, 22, '●', { color: i < n ? 'green' : 'gray', on: i < n }));

const rateLimit = lesson('gateway · rate limit', [
  {
    title: 'Por quê',
    narration:
      'Sem limite, um único cliente, um bot ou um bug em loop pode consumir todos os recursos e derrubar o serviço para todos. Rate limit define quantas requisições cada cliente pode fazer por período.',
    scene: {
      nodes: [U('bot', 8, 50, 'bot', { danger: true }), N('api', 75, 50, 'API', { icon: 'server', danger: true, sub: 'sobrecarregada' })],
      links: [L('bot', 'api')],
      packets: Array.from({ length: 8 }, (_, i) => P('bot', 'api', i * 250, i * 250 + 600, { color: 'red' })),
      h: 200,
    },
  },
  {
    title: 'Token bucket',
    narration:
      'O algoritmo mais usado é o token bucket. Cada cliente tem um balde com fichas que se reabastece em ritmo fixo. Cada requisição gasta uma ficha. Balde vazio, a requisição é recusada. Isso permite pequenos picos, mas limita a média.',
    scene: {
      nodes: [U('c', 8, 60, 'cliente'), ...bucket(2), N('api', 88, 60, 'API', { icon: 'server' }), N('g', 40, 60, 'Limiter', { icon: 'layers', color: 'yellow', on: true, sub: '5 fichas · +1/s' })],
      links: [L('c', 'g'), L('g', 'api')],
      packets: [P('c', 'g', 0, 500), P('g', 'api', 500, 1000, { color: 'green', label: 'ok' }), P('c', 'g', 1100, 1600), P('g', 'c', 1600, 2100, { color: 'red', label: '429' })],
    },
  },
  {
    title: 'Janelas',
    narration:
      'Outras opções: janela fixa conta requisições por minuto, simples mas permite rajadas na virada. Janela deslizante suaviza isso. E o leaky bucket processa em ritmo constante, como um funil.',
    scene: {
      loop: 4500, cols: 3,
      cards: [
        { title: 'Fixed window', desc: '100 req por minuto cheio.', color: 'yellow' },
        { title: 'Sliding window', desc: 'Últimos 60 s, contínuo.', color: 'green' },
        { title: 'Leaky bucket', desc: 'Saída em ritmo constante.', color: 'blue' },
      ],
    },
  },
  {
    title: '429',
    narration:
      'Quando o limite estoura, a resposta é o status quatro dois nove, Too Many Requests, com o cabeçalho Retry-After dizendo quando tentar de novo. Em vários servidores, o contador fica centralizado, normalmente no Redis.',
    scene: {
      code: { title: 'HTTP', lines: ['> GET /api/produtos', '< HTTP/1.1 429 Too Many Requests', '< Retry-After: 30', '< X-RateLimit-Limit: 100', '< X-RateLimit-Remaining: 0', '# contador por cliente: INCR rl:cliente42 no Redis'] },
    },
  },
], [
  ty('Qual status HTTP indica que o cliente excedeu o limite?', ['429', '429 too many requests'], '429 Too Many Requests.', { placeholder: 'código' }),
  ty('Qual cabeçalho diz ao cliente quando tentar novamente?', ['retry-after'], 'Retry-After.', { terminal: true }),
  ch('No token bucket, o que acontece quando o balde está vazio?', ['A requisição é recusada até novas fichas chegarem', 'A requisição passa assim mesmo', 'O balde é apagado', 'O servidor reinicia'], 'Sem ficha, sem requisição.'),
]);

export const sd06Lessons = [
  meta('api-gateway', 'API Gateway', 'Um ponto de entrada único que roteia para os serviços.', gateway),
  meta('rate-limit', 'Rate Limit', 'Limite de requisições por cliente.', rateLimit),
];

export const sd06Challenge: Question[] = [
  ch('Com 10 instâncias da API, onde guardar o contador de rate limit?', ['Em um store compartilhado como Redis', 'Na memória de cada instância', 'No navegador do cliente', 'No DNS'], 'Senão cada instância conta separado e o limite vira 10×.'),
  ch('Qual algoritmo permite pequenas rajadas mas limita a média?', ['Token bucket', 'Fixed window sem limite', 'Round robin', 'Least connections'], 'O balde acumula fichas para picos curtos.'),
  ty('Status HTTP de rate limit estourado:', ['429'], '429.', { placeholder: 'código' }),
  ch('Qual a diferença central entre API Gateway e Load Balancer?', ['O gateway entende a API (rotas, auth, limites); o LB só distribui', 'Não há diferença', 'O LB faz autenticação', 'O gateway armazena dados'], 'Funções complementares.'),
];
