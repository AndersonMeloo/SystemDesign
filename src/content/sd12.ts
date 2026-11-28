import type { Question } from '../data/types';
import { DB, L, N, P, U, ch, lesson, meta, ty } from './kit';

const usersCol = [U('u1', 8, 15), U('u2', 8, 38), U('u3', 8, 62), U('u4', 8, 85)];
const uLinks = (to: string) => [L('u1', to), L('u2', to), L('u3', to), L('u4', to)];

const cache = lesson('rota para 1 milhão', [
  {
    title: 'Consulta',
    narration:
      'Um milhão de usuários chegando, e todos pedem a mesma página inicial. Cada requisição vai ao banco, que recalcula a mesma consulta sem parar. O p99 passa de oitocentos milissegundos.',
    scene: {
      pills: [{ text: 'p99 893 ms', tone: 'red' }, { text: '953.800 usuários ativos', tone: 'gray' }],
      nodes: [...usersCol, DB('db', 75, 50, 'banco', { fill: 0.85, hot: true, w: 72 })],
      links: uLinks('db'),
      packets: [P('u1', 'db', 0, 700), P('u2', 'db', 150, 850), P('u3', 'db', 300, 1000), P('u4', 'db', 450, 1150), P('u1', 'db', 1300, 2000), P('u3', 'db', 1500, 2200)],
      meters: [{ label: 'CPU do banco', value: 94 }],
    },
  },
  {
    title: 'Cache',
    narration:
      'Colocamos um cache em memória, como o Redis, entre a aplicação e o banco. Ler da memória leva menos de um milissegundo. Quando o dado está no cache, é um acerto, um hit, e o banco nem fica sabendo.',
    scene: {
      pills: [{ text: 'p99 45 ms', tone: 'green' }, { text: 'acerto', tone: 'green', icon: 'check' }],
      nodes: [...usersCol, N('r', 52, 50, 'Redis', { icon: 'zap', color: 'red', on: true, sub: 'memória' }), DB('db', 88, 50, 'banco', { fill: 0.25 })],
      links: [...uLinks('r'), L('r', 'db', { dim: true })],
      packets: [P('u1', 'r', 0, 500, { color: 'red' }), P('u2', 'r', 150, 650, { color: 'red' }), P('u3', 'r', 300, 800, { color: 'red' }), P('u4', 'r', 450, 950, { color: 'red' }), P('r', 'u2', 900, 1300, { color: 'green' })],
      meters: [{ label: 'CPU do banco', value: 18 }],
    },
  },
  {
    title: 'Cache-aside',
    narration:
      'O padrão mais comum é o cache-aside. A aplicação procura no cache. Se não acha, é um miss: ela busca no banco, grava no cache com um tempo de expiração, e devolve. A próxima leitura já é um hit.',
    scene: {
      loop: 4000,
      nodes: [N('app', 12, 50, 'App', { icon: 'server' }), N('r', 50, 20, 'Redis', { icon: 'zap', color: 'red' }), DB('db', 50, 85, 'banco'), N('ok', 88, 50, 'resposta', { icon: 'check', color: 'green' })],
      links: [L('app', 'r'), L('app', 'db'), L('app', 'ok')],
      packets: [P('app', 'r', 0, 500, { color: 'red', label: 'GET' }), P('r', 'app', 500, 900, { color: 'gray', label: 'miss' }), P('app', 'db', 1000, 1500, { color: 'blue', label: 'SELECT' }), P('db', 'app', 1500, 1900, { color: 'blue' }), P('app', 'r', 2000, 2500, { color: 'red', label: 'SET EX 60' }), P('app', 'ok', 2600, 3200, { color: 'green' })],
    },
  },
], [
  ch('O que é um cache hit?', ['O dado pedido já estava no cache', 'O cache caiu', 'O dado teve que vir do banco', 'O cache foi apagado'], 'Hit = encontrado; miss = não encontrado.'),
  ch('No padrão cache-aside, quem preenche o cache?', ['A aplicação, depois de um miss', 'O banco automaticamente', 'O usuário', 'O load balancer'], 'Lazy loading pela aplicação.'),
  ty('Comando Redis que grava a chave com expiração de 60 s: SET chave valor __ 60', ['ex'], 'SET chave valor EX 60.', { terminal: true }),
]);

const estimativas = lesson('cache · estimativas', [
  {
    title: 'Hit ratio',
    narration:
      'A métrica principal é o hit ratio. Com dez mil requisições por segundo e noventa por cento de acerto, só mil por segundo chegam ao banco. Subir para noventa e nove por cento derruba para cem. Cada nove a mais vale muito.',
    scene: {
      big: { label: '10.000 req/s × (1 − 0,90)', value: '1.000 req/s no banco', tone: 'green' },
      meters: [{ label: 'hit ratio', value: 90 }, { label: 'carga restante no banco', value: 10 }],
    },
  },
  {
    title: 'Memória',
    narration:
      'Para dimensionar a memória, multiplique o número de chaves pelo tamanho médio. Um milhão de produtos de um kilobyte dá cerca de um gigabyte. Some uma margem para o overhead do Redis e para crescimento.',
    scene: {
      code: { title: 'conta de padaria', lines: ['chaves       = 1.000.000 produtos', 'tamanho      = ~1 KB cada', 'total        = 1.000.000 × 1 KB ≈ 1 GB', 'overhead     = +30% → ~1,3 GB', '# um Redis de 2 GB resolve com folga'] },
    },
  },
  {
    title: '80/20',
    narration:
      'Você não precisa cachear tudo. Pela regra do oitenta e vinte, uns vinte por cento dos itens recebem oitenta por cento dos acessos. Cachear só esses itens quentes já entrega a maior parte do ganho.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: '20% dos itens', desc: 'Recebem 80% do tráfego. Cacheie estes.', color: 'red', icon: 'zap' },
        { title: '80% dos itens', desc: 'Recebem 20% do tráfego. Podem ficar no banco.', color: 'gray', icon: 'db' },
      ],
    },
  },
], [
  ty('20.000 req/s com hit ratio de 95%. Quantas req/s chegam ao banco?', ['1000', '1.000', '1000 req/s'], '20.000 × 0,05 = 1.000.', { placeholder: 'número' }),
  ty('500.000 chaves de 2 KB. Quantos GB, sem overhead?', ['1', '1 gb', '1gb'], '500.000 × 2 KB = 1 GB.', { placeholder: 'GB' }),
  ch('Pela regra 80/20, o que cachear primeiro?', ['Os ~20% de itens mais acessados', 'Todos os itens igualmente', 'Os itens menos acessados', 'Nada'], 'Itens quentes primeiro.'),
]);

const adicionais = lesson('cache · problemas', [
  {
    title: 'Invalidação',
    narration:
      'O desafio clássico é manter o cache atualizado. Com TTL, o dado expira sozinho. No write-through, toda escrita atualiza banco e cache juntos. No write-back, escreve só no cache e o banco depois: rápido, mas arrisca perder dados.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'TTL', desc: 'Expira sozinho.', color: 'yellow' },
        { title: 'Invalidar ao escrever', desc: 'DEL na chave após UPDATE.', color: 'green' },
        { title: 'Write-through', desc: 'Banco + cache juntos.', color: 'blue' },
        { title: 'Write-back', desc: 'Cache primeiro, banco depois.', color: 'red' },
      ],
    },
  },
  {
    title: 'Eviction',
    narration:
      'Quando a memória enche, o cache precisa expulsar alguém. A política mais comum é o LRU, Least Recently Used: sai quem foi usado há mais tempo. Também existe o LFU, que tira o menos usado no total.',
    scene: {
      code: { title: 'redis.conf', lines: ['maxmemory 2gb', 'maxmemory-policy allkeys-lru', '# memória cheia → remove a chave usada há mais tempo'] },
    },
  },
  {
    title: 'Stampede',
    narration:
      'O perigo é o cache stampede. Uma chave muito popular expira, e milhares de requisições dão miss ao mesmo tempo, todas indo ao banco. A solução é deixar só uma recalcular, com um lock, ou renovar antes de expirar.',
    scene: {
      nodes: [...usersCol, N('r', 50, 50, 'Redis', { icon: 'zap', color: 'red', sub: 'chave expirou!' }), DB('db', 88, 50, 'banco', { hot: true, fill: 0.95 })],
      links: [...uLinks('r'), L('r', 'db', { color: 'red' })],
      packets: [P('u1', 'r', 0, 400), P('u2', 'r', 50, 450), P('u3', 'r', 100, 500), P('u4', 'r', 150, 550), P('r', 'db', 500, 900, { color: 'red' }), P('r', 'db', 600, 1000, { color: 'red' }), P('r', 'db', 700, 1100, { color: 'red' })],
      callout: ['red', 'Thundering herd: todos recalculam a mesma chave ao mesmo tempo.'],
    },
  },
], [
  ty('Política de eviction que remove o item usado há mais tempo (sigla):', ['lru'], 'LRU, Least Recently Used.'),
  ch('O que é cache stampede?', ['Muitas requisições dão miss juntas e sobrecarregam o banco', 'O cache ficar cheio', 'Dados duplicados no cache', 'Um cache em cada servidor'], 'Também chamado de thundering herd.'),
  ch('Qual estratégia escreve primeiro no cache e só depois no banco?', ['Write-back', 'Write-through', 'Cache-aside', 'TTL'], 'Rápida, mas pode perder dados se o cache cair.'),
]);

export const sd12Lessons = [
  meta('cache', 'Cache', 'Resultados em memória para poupar o banco.', cache),
  meta('estimativas-cache', 'Estimativas com Cache', 'Dimensionar memória e alívio de carga.', estimativas),
  meta('cache-adicional', 'Tópicos adicionais sobre Cache', 'Invalidação, expiração e problemas comuns.', adicionais),
];

export const sd12Challenge: Question[] = [
  ch('O preço de um produto mudou, mas o site mostra o antigo por 10 minutos. Correção mais direta?', ['Invalidar (DEL) a chave do produto ao atualizar', 'Aumentar o TTL', 'Desligar o banco', 'Trocar LRU por LFU'], 'Invalidação na escrita.'),
  ty('5.000 req/s com hit ratio de 80%. Quantas req/s chegam ao banco?', ['1000', '1.000'], '5.000 × 0,2 = 1.000.', { placeholder: 'número' }),
  ch('Como mitigar o cache stampede de uma chave muito popular?', ['Lock para um único recálculo ou renovação antecipada', 'Remover o TTL de todas as chaves', 'Usar mais réplicas de banco apenas', 'Desligar o cache'], 'Evita que todos recalculem juntos.'),
  ty('Comando Redis para apagar uma chave:', ['del', 'unlink'], 'DEL (ou UNLINK).', { terminal: true }),
];
