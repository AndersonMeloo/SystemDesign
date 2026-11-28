import type { Question } from '../data/types';
import { C, DB, L, N, P, T, U, ch, lesson, meta, ty } from './kit';

/* 1. Introdução ---------------------------------------------------- */
const intro = lesson('banco · introdução', [
  {
    title: 'Por quê',
    narration:
      'Servidores podem reiniciar a qualquer momento, e tudo o que está na memória se perde. O banco de dados é onde a informação fica guardada de forma durável, organizada e fácil de consultar.',
    scene: {
      nodes: [U('u', 10, 50, 'usuário'), N('api', 42, 50, 'API', { icon: 'server', sub: 'memória volátil' }), DB('db', 82, 50, 'banco', { fill: 0.6, sub: 'disco durável' })],
      links: [L('u', 'api', { dashed: true }), L('api', 'db', { dashed: true })],
      packets: [P('u', 'api', 0, 600, { label: 'cadastro' }), P('api', 'db', 700, 1300, { color: 'blue', label: 'INSERT' }), P('db', 'api', 1500, 2000, { color: 'green', label: 'ok' })],
    },
  },
  {
    title: 'Tabelas',
    narration:
      'No banco relacional, os dados vivem em tabelas, com linhas e colunas. Cada tabela tem um esquema que define os tipos, e uma chave primária que identifica cada linha de forma única.',
    scene: {
      code: {
        title: 'SQL',
        lines: [
          'CREATE TABLE usuarios (',
          '  id     SERIAL PRIMARY KEY,',
          '  nome   TEXT NOT NULL,',
          '  email  TEXT UNIQUE',
          ');',
          "INSERT INTO usuarios (nome, email) VALUES ('Ana', 'ana@ex.com');",
          '-- id=1 | nome=Ana | email=ana@ex.com',
        ],
      },
    },
  },
  {
    title: 'Ler e escrever',
    narration:
      'A aplicação conversa com o banco usando SQL. SELECT lê, INSERT cria, UPDATE altera e DELETE remove. Ler e escrever têm custos diferentes, e boa parte do System Design é sobre equilibrar essas duas cargas.',
    scene: {
      loop: 4000,
      cards: [
        { title: 'SELECT', desc: 'Lê linhas', tag: 'read', color: 'green' },
        { title: 'INSERT', desc: 'Cria linhas', tag: 'write', color: 'orange' },
        { title: 'UPDATE', desc: 'Altera linhas', tag: 'write', color: 'yellow' },
        { title: 'DELETE', desc: 'Remove linhas', tag: 'write', color: 'red' },
      ],
    },
  },
], [
  ty('Qual comando SQL lê dados de uma tabela?', ['select'], 'SELECT lê; INSERT, UPDATE e DELETE escrevem.', { terminal: true }),
  ch('Por que não guardar os dados só na memória do servidor?', [
    'A memória se perde quando o servidor reinicia ou cai',
    'A memória é mais lenta que o disco',
    'Servidores não têm memória',
    'Porque SQL não funciona em memória',
  ], 'O banco garante persistência (durabilidade).'),
  ch('O que identifica de forma única cada linha de uma tabela?', ['A chave primária', 'O nome da tabela', 'O índice de texto', 'O usuário do banco'], 'PRIMARY KEY.'),
]);

/* 2. ACID ---------------------------------------------------------- */
const acidCards = (hi: number) => ({
  hi,
  cards: [
    { title: 'Atomicidade', desc: 'Tudo ou nada', tag: '01', color: 'blue' },
    { title: 'Consistência', desc: 'Regras sempre válidas', tag: '02', color: 'yellow' },
    { title: 'Isolamento', desc: 'Transações não se atrapalham', tag: '03', color: 'purple' },
    { title: 'Durabilidade', desc: 'Commit sobrevive a quedas', tag: '04', color: 'green' },
  ],
});
const acid = lesson('transações · ACID', [
  {
    title: 'Atomicidade',
    narration:
      'Uma transferência tira cem reais da conta A e coloca na conta B. Atomicidade garante que as duas operações acontecem juntas, ou nenhuma acontece. Se algo falhar no meio, o banco faz rollback e desfaz tudo.',
    scene: {
      ...acidCards(0),
      nodes: [N('a', 18, 50, 'Conta A', { icon: 'db', sub: 'R$ 500 → 400' }), N('tx', 50, 50, 'Transação', { icon: 'refresh', color: 'blue', on: true }), N('b', 82, 50, 'Conta B', { icon: 'db', sub: 'R$ 100 → 200' })],
      links: [L('a', 'tx', { dashed: true }), L('tx', 'b', { dashed: true })],
      packets: [P('a', 'tx', 0, 800, { label: '-100' }), P('tx', 'b', 900, 1700, { color: 'green', label: '+100' })],
      h: 200,
    },
  },
  {
    title: 'Consistência',
    narration:
      'Consistência significa que toda transação leva o banco de um estado válido para outro estado válido. Regras como chave estrangeira, NOT NULL ou "saldo não pode ser negativo" nunca são violadas.',
    scene: {
      ...acidCards(1),
      code: { title: 'constraint', lines: ['ALTER TABLE contas ADD CHECK (saldo >= 0);', 'UPDATE contas SET saldo = saldo - 900 WHERE id = 1;', '! ERROR: violates check constraint "contas_saldo_check"'] },
    },
  },
  {
    title: 'Isolamento',
    narration:
      'Isolamento garante que transações rodando ao mesmo tempo não enxergam os dados pela metade umas das outras. Os níveis vão de read committed até serializable: quanto mais isolado, mais seguro, porém mais lento.',
    scene: {
      ...acidCards(2),
      nodes: [N('t1', 18, 30, 'T1', { icon: 'cpu', color: 'purple', sub: 'transferindo…' }), N('t2', 18, 75, 'T2', { icon: 'cpu', color: 'cyan', sub: 'lendo saldo' }), DB('db', 78, 52, 'banco')],
      links: [L('t1', 'db'), L('t2', 'db', { dashed: true })],
      packets: [P('t1', 'db', 0, 900, { color: 'purple', label: 'escreve' }), P('t2', 'db', 300, 1200, { color: 'cyan', label: 'lê versão confirmada' })],
      h: 220,
    },
  },
  {
    title: 'Durabilidade',
    narration:
      'Durabilidade garante que, depois do COMMIT, o dado não se perde, nem se a energia acabar. O banco grava primeiro em um log no disco, o WAL, e só então confirma para a aplicação.',
    scene: {
      ...acidCards(3),
      nodes: [N('app', 15, 50, 'App', { icon: 'server' }), N('wal', 50, 50, 'WAL (log)', { icon: 'layers', color: 'green' }), DB('db', 85, 50, 'disco', { color: 'green', fill: 0.7 })],
      links: [L('app', 'wal', { dashed: true }), L('wal', 'db', { dashed: true })],
      packets: [P('app', 'wal', 0, 700, { label: 'COMMIT' }), P('wal', 'db', 800, 1500, { color: 'green' }), P('wal', 'app', 1600, 2300, { color: 'green', label: 'ok' })],
      h: 200,
    },
  },
], [
  ty('Qual letra do ACID garante o "tudo ou nada"? (letra ou nome)', ['a', 'atomicidade', 'atomicity'], 'Atomicidade.'),
  ty('Qual comando SQL desfaz uma transação em andamento?', ['rollback', 'rollback;'], 'ROLLBACK desfaz; COMMIT confirma.', { terminal: true }),
  ch('Depois do COMMIT a energia acabou. Qual propriedade garante que o dado continua lá?', ['Durabilidade', 'Isolamento', 'Atomicidade', 'Consistência'], 'O WAL no disco garante a durabilidade.'),
]);

/* 3. BASE ---------------------------------------------------------- */
const base = lesson('distribuído · BASE', [
  {
    title: 'O que é',
    narration:
      'BASE é a filosofia de muitos bancos distribuídos. Basically Available: o sistema quase sempre responde. Soft state: o estado pode mudar sozinho enquanto sincroniza. Eventual consistency: com o tempo, todas as cópias ficam iguais.',
    scene: {
      loop: 4500,
      cards: [
        { title: 'Basically Available', desc: 'Responde mesmo com partes falhando.', tag: 'BA', color: 'green' },
        { title: 'Soft state', desc: 'O estado muda durante a sincronização.', tag: 'S', color: 'yellow' },
        { title: 'Eventual consistency', desc: 'As réplicas convergem com o tempo.', tag: 'E', color: 'purple' },
      ],
    },
  },
  {
    title: 'Eventual',
    narration:
      'Veja o efeito: a curtida é gravada em um nó e se espalha para os outros alguns milissegundos depois. Durante essa janela, usuários diferentes podem ver contagens diferentes. Para curtidas, tudo bem.',
    scene: {
      nodes: [U('u', 8, 50, 'curtiu'), DB('n1', 40, 50, 'nó 1', { color: 'purple', sub: '101 likes' }), DB('n2', 80, 20, 'nó 2', { color: 'purple', sub: '100 → 101' }), DB('n3', 80, 80, 'nó 3', { color: 'purple', sub: '100 → 101' })],
      links: [L('u', 'n1'), L('n1', 'n2', { dashed: true }), L('n1', 'n3', { dashed: true })],
      packets: [P('u', 'n1', 0, 500, { label: '+1' }), P('n1', 'n2', 900, 1900, { color: 'purple', label: 'sync' }), P('n1', 'n3', 1300, 2400, { color: 'purple', label: 'sync' })],
    },
  },
  {
    title: 'ACID x BASE',
    narration:
      'ACID prioriza correção imediata, ideal para dinheiro e estoque. BASE prioriza disponibilidade e escala, ideal para feeds, curtidas e métricas. Escolha pelo custo de um dado temporariamente desatualizado.',
    scene: {
      cols: 2,
      hi: -1,
      cards: [
        { title: 'ACID', desc: 'Consistência forte, transações. Pagamentos, estoque, contas.', color: 'blue', icon: 'lock' },
        { title: 'BASE', desc: 'Alta disponibilidade e escala. Feeds, likes, analytics.', color: 'purple', icon: 'layers' },
      ],
    },
  },
], [
  ch('O que significa "eventual consistency"?', ['As réplicas ficam iguais depois de um tempo', 'O dado nunca fica consistente', 'Toda leitura é sempre a mais recente', 'O banco só aceita uma escrita por vez'], 'Convergem com o tempo, sem garantia imediata.'),
  ch('Qual caso combina melhor com BASE?', ['Contador de curtidas de uma rede social', 'Saldo bancário', 'Reserva do último assento do avião', 'Baixa de estoque com pagamento'], 'Uma contagem atrasada alguns segundos não causa prejuízo.'),
  ty('Complete a sigla: Basically Available, Soft state, ______ consistency', ['eventual'], 'Eventual consistency.'),
]);

/* 4. DBs ----------------------------------------------------------- */
const dbs = lesson('banco · tipos', [
  {
    title: 'Relacional',
    narration:
      'O banco relacional, como PostgreSQL e MySQL, organiza tudo em tabelas ligadas por chaves. É excelente quando os dados têm relações e você precisa de transações e consultas flexíveis com JOIN.',
    scene: {
      code: { title: 'PostgreSQL', lines: ['SELECT p.id, c.nome, p.total', 'FROM pedidos p', 'JOIN clientes c ON c.id = p.cliente_id', "WHERE p.status = 'pago';"] },
      callout: ['blue', 'Relações + transações + SQL: o canivete suíço dos bancos.'],
    },
  },
  {
    title: 'NoSQL',
    narration:
      'Os bancos NoSQL trocam parte dessa flexibilidade por escala e velocidade. Documento guarda JSON, chave-valor responde em microssegundos, colunar aguenta escritas gigantes, e grafo navega relações complexas.',
    scene: {
      loop: 6000,
      cols: 3,
      cards: [
        { title: 'Documento', desc: 'MongoDB · JSON flexível', color: 'green', icon: 'layers' },
        { title: 'Chave-valor', desc: 'Redis, DynamoDB · cache e sessão', color: 'red', icon: 'zap' },
        { title: 'Colunar', desc: 'Cassandra · escrita massiva', color: 'yellow', icon: 'db' },
        { title: 'Grafo', desc: 'Neo4j · amigos de amigos', color: 'purple', icon: 'refresh' },
        { title: 'Time-series', desc: 'InfluxDB, Timescale · métricas', color: 'cyan', icon: 'cpu' },
        { title: 'Busca', desc: 'Elasticsearch · texto livre', color: 'orange', icon: 'inbox' },
      ],
    },
  },
  {
    title: 'Escolher',
    narration:
      'Não existe banco melhor, existe banco certo para cada acesso. Muitos sistemas usam vários: Postgres para pedidos, Redis para sessão e Elasticsearch para busca. Isso se chama persistência poliglota.',
    scene: {
      nodes: [N('api', 15, 50, 'API', { icon: 'server' }), DB('pg', 55, 15, 'Postgres', { sub: 'pedidos' }), DB('rd', 85, 50, 'Redis', { color: 'red', sub: 'sessão' }), DB('es', 55, 85, 'Elastic', { color: 'orange', sub: 'busca' })],
      links: [L('api', 'pg'), L('api', 'rd'), L('api', 'es')],
      packets: [P('api', 'pg', 0, 700, { color: 'blue' }), P('api', 'rd', 800, 1400, { color: 'red' }), P('api', 'es', 1500, 2200, { color: 'orange' })],
    },
  },
], [
  ch('Qual tipo de banco usar para guardar sessões de usuário com leitura muito rápida?', ['Chave-valor (ex.: Redis)', 'Grafo', 'Colunar analítico', 'Planilha'], 'Acesso por chave, em memória.'),
  ch('Uma rede social quer sugerir "amigos de amigos". Qual tipo encaixa melhor?', ['Grafo', 'Chave-valor', 'Time-series', 'Blob store'], 'Grafos navegam relações em vários níveis.'),
  ty('Qual banco relacional open source tem um elefante no logo?', ['postgres', 'postgresql', 'pg'], 'PostgreSQL.'),
]);

/* 5. Sharding ------------------------------------------------------ */
const shardNodes = (hot = false) => [
  U('u1', 12, 12), U('u2', 34, 12), U('u3', 56, 12), U('u4', 78, 12),
  DB('s0', 12, 55, 'shard 0', { color: 'purple', fill: hot ? 0.95 : 0.5, hot }), DB('s1', 37, 55, 'shard 1', { color: 'purple', fill: 0.35 }),
  DB('s2', 62, 55, 'shard 2', { color: 'purple', fill: 0.4 }), DB('s3', 87, 55, 'shard 3', { color: 'purple', fill: 0.3 }),
  C('a', 8, 90, 'A', { color: 'purple' }), C('b', 16, 90, 'B', { color: 'purple' }), C('c', 33, 90, 'C', { color: 'purple' }), C('d', 41, 90, 'D', { color: 'purple' }),
  C('e', 58, 90, 'E', { color: 'purple' }), C('f', 66, 90, 'F', { color: 'purple' }), C('g', 83, 90, 'G', { color: 'purple' }), C('h', 91, 90, 'H', { color: 'purple' }),
];
const sharding = lesson('banco · sharding', [
  {
    title: 'Sob carga',
    narration:
      'Um único banco recebendo todas as leituras e escritas acaba no limite: CPU, disco e conexões. Comprar uma máquina maior, a escala vertical, ajuda por um tempo, mas tem teto e fica caro.',
    scene: {
      nodes: [U('u1', 10, 15), U('u2', 30, 15), U('u3', 50, 15), U('u4', 70, 15), U('u5', 90, 15), DB('db', 50, 70, 'database', { hot: true, fill: 0.95, w: 80 })],
      links: [L('u1', 'db'), L('u2', 'db'), L('u3', 'db'), L('u4', 'db'), L('u5', 'db')],
      packets: [P('u1', 'db', 0, 700), P('u2', 'db', 200, 900), P('u3', 'db', 400, 1100), P('u4', 'db', 600, 1300), P('u5', 'db', 800, 1500)],
      meters: [{ label: 'CPU do banco', value: 98 }],
    },
  },
  {
    title: 'Sharding',
    narration:
      'Sharding divide os dados entre vários bancos. Cada shard guarda só uma fatia: clientes A e B no shard zero, C e D no shard um, e assim por diante. Cada usuário vai direto ao shard que tem o seu dado.',
    scene: {
      h: 320,
      nodes: shardNodes(),
      links: [L('u1', 's0'), L('u2', 's1'), L('u3', 's2'), L('u4', 's3')],
      packets: [P('u1', 's0', 0, 700), P('u2', 's1', 300, 1000), P('u3', 's2', 600, 1300), P('u4', 's3', 900, 1600)],
    },
  },
  {
    title: 'Chave',
    narration:
      'A escolha do shard vem da chave de sharding. Com hash, a conta é hash da chave módulo o número de shards: usuário quatorze, com quatro shards, vai para o shard dois. Com range, cada shard guarda um intervalo, como ids de 1 a 1 milhão.',
    scene: {
      h: 320,
      nodes: [...shardNodes(), T('fx', 50, 34, 'shard = hash(user_id) % 4  →  14 % 4 = 2', { color: 'purple' })],
      links: [L('u3', 's2', { color: 'purple' })],
      packets: [P('u3', 's2', 0, 900, { color: 'purple', label: 'user 14' })],
    },
  },
  {
    title: 'Custos',
    narration:
      'Sharding tem custos. Consultas que cruzam shards, como JOINs, ficam caras. Uma chave ruim cria um shard quente. E adicionar shards exige mover dados; o consistent hashing reduz o quanto precisa ser movido.',
    scene: {
      h: 320,
      nodes: [...shardNodes(true), T('fx', 50, 34, 'chave ruim → shard 0 quente', { color: 'red' })],
      links: [L('u1', 's0', { color: 'red' }), L('u2', 's0', { color: 'red' }), L('u3', 's0', { color: 'red' }), L('u4', 's3', { dim: true })],
      packets: [P('u1', 's0', 0, 600, { color: 'red' }), P('u2', 's0', 200, 800, { color: 'red' }), P('u3', 's0', 400, 1000, { color: 'red' })],
      callout: ['red', 'JOIN entre shards, hotspot e resharding são os preços do sharding.'],
    },
  },
], [
  ty('Com 4 shards e sharding por hash(user_id) % 4, para qual shard vai o user_id 14?', ['2', 'shard 2'], '14 % 4 = 2.', { placeholder: 'número' }),
  ch('Qual operação fica mais difícil depois do sharding?', ['JOIN entre dados de shards diferentes', 'Ler um registro pela chave', 'Inserir um registro novo', 'Fazer backup de um shard'], 'O dado relacionado pode estar em outra máquina.'),
  ch('Para que serve o consistent hashing?', ['Reduzir os dados movidos ao adicionar ou remover shards', 'Criptografar a chave', 'Evitar índices', 'Deixar o banco ACID'], 'Só uma fração das chaves muda de lugar.'),
]);

/* 6. Partições lógicas -------------------------------------------- */
const particoes = lesson('banco · particionamento', [
  {
    title: 'Tabela gigante',
    narration:
      'Imagine uma tabela de pedidos com um bilhão de linhas. Mesmo com índices, manutenção e consultas por período ficam pesadas. A ideia do particionamento é quebrar essa tabela em pedaços menores, no mesmo banco.',
    scene: {
      nodes: [DB('db', 50, 50, 'pedidos', { fill: 0.95, w: 90, sub: '1.000.000.000 linhas', hot: true })],
      h: 220,
    },
  },
  {
    title: 'Por range',
    narration:
      'No particionamento por range, cada partição guarda um intervalo, por exemplo um ano. A tabela continua parecendo uma só para a aplicação, mas internamente são várias.',
    scene: {
      code: {
        title: 'PostgreSQL',
        lines: [
          'CREATE TABLE pedidos (id bigint, criado_em date, total numeric)',
          '  PARTITION BY RANGE (criado_em);',
          "CREATE TABLE pedidos_2025 PARTITION OF pedidos FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');",
          "CREATE TABLE pedidos_2026 PARTITION OF pedidos FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');",
        ],
      },
      callout: ['blue', 'Também existem LIST (ex.: por região) e HASH (espalhar uniformemente).'],
    },
  },
  {
    title: 'Pruning',
    narration:
      'O ganho vem do partition pruning: uma consulta de 2026 lê só a partição de 2026 e ignora as outras. E apagar dados antigos vira só remover uma partição inteira, sem DELETE linha por linha.',
    scene: {
      nodes: [N('q', 16, 50, 'ano = 2026', { icon: 'terminal', sub: 'WHERE' }), DB('p24', 50, 15, '2024', { dim: true, fill: 0.8 }), DB('p25', 72, 15, '2025', { dim: true, fill: 0.8 }), DB('p26', 61, 75, '2026', { color: 'green', fill: 0.4 })],
      links: [L('q', 'p26', { color: 'green' }), L('q', 'p24', { dim: true }), L('q', 'p25', { dim: true })],
      packets: [P('q', 'p26', 0, 800, { color: 'green' })],
    },
  },
  {
    title: 'x Sharding',
    narration:
      'A diferença para o sharding: partições lógicas ficam na mesma máquina e no mesmo banco. Sharding espalha os dados por máquinas diferentes. Muitas vezes os dois se combinam.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Partição lógica', desc: 'Mesmo servidor. Organiza e acelera consultas e manutenção.', color: 'blue', icon: 'layers' },
        { title: 'Sharding', desc: 'Vários servidores. Divide carga e armazenamento.', color: 'purple', icon: 'server' },
      ],
    },
  },
], [
  ch('Qual a principal diferença entre partição lógica e sharding?', ['Partições ficam no mesmo servidor; shards em servidores diferentes', 'Partições não usam SQL', 'Sharding só funciona com datas', 'Não existe diferença'], 'Partição organiza; sharding distribui.'),
  ty('Complete para particionar por intervalo de datas: PARTITION BY ____ (criado_em)', ['range'], 'PARTITION BY RANGE.', { terminal: true }),
  ch('O que é partition pruning?', ['O banco lê só as partições relevantes para a consulta', 'Apagar partições automaticamente', 'Duplicar partições', 'Criptografar partições'], 'Ignorar partições que não podem ter o dado.'),
]);

/* 7. CAP ----------------------------------------------------------- */
const cap = lesson('distribuído · CAP', [
  {
    title: 'C, A, P',
    narration:
      'O teorema CAP fala de três propriedades. Consistência: toda leitura vê a última escrita. Disponibilidade: toda requisição recebe resposta. Tolerância a partição: o sistema continua funcionando mesmo com a rede entre os nós quebrada.',
    scene: {
      loop: 4500,
      cards: [
        { title: 'Consistency', desc: 'Todos veem o mesmo dado.', tag: 'C', color: 'blue' },
        { title: 'Availability', desc: 'Sempre responde.', tag: 'A', color: 'green' },
        { title: 'Partition tolerance', desc: 'Aguenta rede quebrada.', tag: 'P', color: 'orange' },
      ],
    },
  },
  {
    title: 'Partição',
    narration:
      'Em sistemas distribuídos, partições de rede vão acontecer. Então o P não é opcional. Quando o link entre os nós cai, sobra a escolha: consistência ou disponibilidade.',
    scene: {
      nodes: [U('u1', 10, 30, 'escreve x=2'), U('u2', 10, 75, 'lê x'), DB('n1', 40, 30, 'nó 1', { sub: 'x = 2' }), DB('n2', 80, 50, 'nó 2', { sub: 'x = 1' })],
      links: [L('u1', 'n1'), L('u2', 'n2'), L('n1', 'n2', { cut: true })],
      packets: [P('u1', 'n1', 0, 700, { label: 'x=2' }), P('u2', 'n2', 1000, 1800, { color: 'yellow', label: '?' })],
    },
  },
  {
    title: 'CP x AP',
    narration:
      'Um sistema CP recusa a leitura ou a escrita até a rede voltar: prefere errar a mentir. Um sistema AP responde com o dado que tem, mesmo desatualizado, e acerta depois. Bancos de pagamento tendem a CP; carrinhos e feeds, a AP.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'CP', desc: 'Durante a partição: erro ou espera. Ex.: HBase, MongoDB com maioria, Zookeeper.', color: 'blue', icon: 'lock' },
        { title: 'AP', desc: 'Durante a partição: responde com dado possivelmente velho. Ex.: Cassandra, DynamoDB.', color: 'green', icon: 'check' },
      ],
      callout: ['yellow', 'Sem partição, dá para ter C e A. A escolha só aparece quando a rede falha.'],
    },
  },
], [
  ty('Qual letra do CAP é inevitável em sistemas distribuídos?', ['p', 'partition tolerance', 'tolerancia a particao'], 'Partições de rede acontecem; você escolhe entre C e A.'),
  ch('Durante uma partição de rede, um sistema CP…', ['Recusa ou atrasa a operação para não retornar dado inconsistente', 'Responde com o dado que tiver', 'Apaga os dados do nó isolado', 'Ignora a partição'], 'Consistência acima da disponibilidade.'),
  ch('Qual cenário combina melhor com AP?', ['Carrinho de compras que aceita itens mesmo com um nó isolado', 'Transferência bancária', 'Emissão de nota fiscal com número único', 'Venda do último ingresso'], 'Conflitos podem ser resolvidos depois.'),
]);

/* 8. Otimizações --------------------------------------------------- */
const otimizacoes = lesson('banco · performance', [
  {
    title: 'Full scan',
    narration:
      'Sem índice, para achar um e-mail o banco precisa ler a tabela inteira, linha por linha. Isso é um full scan. Com um milhão de linhas, cada busca custa um milhão de comparações.',
    scene: {
      big: { label: 'linhas lidas', value: '1.000.000', tone: 'red' },
      code: { title: 'EXPLAIN', lines: ["EXPLAIN SELECT * FROM usuarios WHERE email = 'ana@ex.com';", '< Seq Scan on usuarios  (rows=1000000)'] },
    },
  },
  {
    title: 'Índice',
    narration:
      'Um índice funciona como o índice de um livro. Ele é uma árvore B ordenada pela coluna, e o banco desce poucos níveis até achar o registro. De um milhão de leituras, caímos para umas quatro.',
    scene: {
      big: { label: 'linhas lidas', value: '4', tone: 'green' },
      nodes: [C('r', 50, 12, 'M', { on: true, color: 'green' }), C('l1', 28, 45, 'D–L', { color: 'green' }), C('r1', 72, 45, 'N–Z', { color: 'gray' }), C('l2', 15, 80, 'A–C', { color: 'gray' }), C('l3', 40, 80, 'ana@', { on: true, color: 'green' })],
      links: [L('r', 'l1', { color: 'green' }), L('r', 'r1'), L('l1', 'l2'), L('l1', 'l3', { color: 'green' })],
      packets: [P('r', 'l1', 0, 600, { color: 'green' }), P('l1', 'l3', 700, 1300, { color: 'green' })],
      h: 220,
    },
  },
  {
    title: 'Custo',
    narration:
      'Índice não é de graça. Cada INSERT ou UPDATE precisa atualizar também os índices, e eles ocupam espaço. Crie índices para as consultas que realmente importam e confira com EXPLAIN.',
    scene: {
      code: { title: 'SQL', lines: ['CREATE INDEX idx_usuarios_email ON usuarios (email);', "EXPLAIN SELECT * FROM usuarios WHERE email = 'ana@ex.com';", '< Index Scan using idx_usuarios_email  (rows=1)'] },
      meters: [{ label: 'custo extra de escrita por índice', value: 30 }],
    },
  },
  {
    title: 'Consultas',
    narration:
      'Além de índices: busque só as colunas necessárias em vez de SELECT asterisco, pagine resultados, e evite o problema N mais um, quando o código faz uma consulta por item dentro de um loop em vez de uma só.',
    scene: {
      cols: 3, loop: 4500,
      cards: [
        { title: 'SELECT só o necessário', desc: 'Menos dados trafegando.', color: 'green' },
        { title: 'Paginação', desc: 'LIMIT + cursor em vez de tudo.', color: 'blue' },
        { title: 'Evite N+1', desc: '1 consulta com JOIN/IN em vez de N.', color: 'red' },
      ],
    },
  },
], [
  ty('Complete: CREATE ____ idx_email ON usuarios (email);', ['index'], 'CREATE INDEX.', { terminal: true }),
  ty('Qual comando mostra o plano de execução de uma consulta?', ['explain', 'explain analyze'], 'EXPLAIN (ou EXPLAIN ANALYZE).', { terminal: true }),
  ch('Qual é o custo de adicionar muitos índices?', ['Escritas ficam mais lentas e ocupam mais espaço', 'Leituras ficam mais lentas', 'O banco perde durabilidade', 'Nenhum'], 'Cada escrita atualiza todos os índices.'),
]);

/* 9. Reads, Writes e Gargalos ------------------------------------- */
const rw = lesson('banco · leitura e escrita', [
  {
    title: 'Proporção',
    narration:
      'A maioria dos sistemas lê muito mais do que escreve. Uma loja pode ter cem visualizações de produto para cada compra. Saber essa proporção diz onde vai ser o gargalo.',
    scene: {
      big: { label: 'leituras : escritas', value: '100 : 1' },
      meters: [{ label: 'leituras', value: 99, suffix: '%' }, { label: 'escritas', value: 1, suffix: '%' }],
    },
  },
  {
    title: 'Réplicas',
    narration:
      'Para escalar leituras, usamos replicação. Todas as escritas vão para o primário, que copia as mudanças para as réplicas. As leituras se espalham entre as réplicas.',
    scene: {
      h: 300,
      nodes: [
        DB('p', 18, 45, 'primary', { color: 'yellow', fill: 0.6 }), DB('r1', 52, 45, 'replica', { color: 'yellow', fill: 0.6 }), DB('r2', 86, 45, 'replica', { color: 'yellow', fill: 0.6 }),
        C('a', 10, 88, 'A', { color: 'yellow' }), C('b', 18, 88, 'B', { color: 'yellow' }), C('c', 26, 88, 'C', { color: 'yellow', dim: true }), C('ra', 52, 88, 'A', { color: 'yellow' }),
      ],
      links: [L('p', 'r1', { color: 'yellow', dashed: true }), L('p', 'r2', { color: 'yellow', dashed: true })],
      packets: [P('p', 'r1', 0, 900, { color: 'yellow', label: 'B' }), P('p', 'r2', 500, 1500, { color: 'yellow', label: 'B' })],
    },
  },
  {
    title: 'Lag',
    narration:
      'A replicação costuma ser assíncrona, então existe o replication lag: o usuário salva o perfil e, lendo de uma réplica, ainda vê a versão antiga. A solução comum é ler do primário logo depois da própria escrita.',
    scene: {
      nodes: [U('u', 10, 50, 'salvou'), DB('p', 45, 22, 'primary', { color: 'yellow', sub: 'nome = "Ana B."' }), DB('r', 45, 80, 'replica', { color: 'yellow', sub: 'nome = "Ana"' })],
      links: [L('u', 'p'), L('u', 'r', { dashed: true }), L('p', 'r', { color: 'yellow', dashed: true, label: 'lag 800 ms' })],
      packets: [P('u', 'p', 0, 600, { label: 'UPDATE' }), P('u', 'r', 800, 1400, { color: 'red', label: 'SELECT → antigo!' })],
    },
  },
  {
    title: 'Escritas',
    narration:
      'Réplicas não ajudam nas escritas, porque todas passam pelo primário. Quando as escritas viram gargalo, os caminhos são agrupar em lotes, enfileirar, ou dividir os dados com sharding.',
    scene: {
      cols: 3, loop: 4500,
      cards: [
        { title: 'Batching', desc: 'Várias escritas em uma operação.', color: 'green' },
        { title: 'Fila', desc: 'Absorve picos e grava no ritmo do banco.', color: 'purple' },
        { title: 'Sharding', desc: 'Divide as escritas entre bancos.', color: 'orange' },
      ],
    },
  },
], [
  ch('Read replicas ajudam principalmente a escalar…', ['Leituras', 'Escritas', 'Transações distribuídas', 'Backups'], 'Escritas continuam indo para o primário.'),
  ty('Como se chama o atraso entre a escrita no primário e a cópia na réplica? (em inglês)', ['replication lag', 'lag'], 'Replication lag.'),
  ch('O usuário edita o perfil e logo vê a versão antiga. Qual correção típica?', ['Ler do primário logo após a própria escrita (read-your-writes)', 'Desligar as réplicas', 'Aumentar o disco', 'Criar mais índices'], 'Garante que o usuário veja o que acabou de gravar.'),
]);

/* 10. Locks otimistas e pessimistas -------------------------------- */
const locksOP = lesson('concorrência · locks', [
  {
    title: 'Lost update',
    narration:
      'Duas pessoas editam o mesmo estoque. As duas leem dez unidades, cada uma vende uma e grava nove. O correto seria oito. Uma atualização sobrescreveu a outra: é o lost update.',
    scene: {
      nodes: [U('a', 10, 25, 'Ana'), U('b', 10, 75, 'Bia'), DB('db', 75, 50, 'estoque', { sub: '10 → 9 (deveria ser 8)', danger: true })],
      links: [L('a', 'db'), L('b', 'db')],
      packets: [P('a', 'db', 0, 700, { label: 'grava 9' }), P('b', 'db', 300, 1000, { color: 'red', label: 'grava 9' })],
    },
  },
  {
    title: 'Pessimista',
    narration:
      'O lock pessimista assume que vai dar conflito. Quem chega primeiro trava a linha com SELECT FOR UPDATE, e o outro espera. É seguro, mas segura conexões e pode virar fila.',
    scene: {
      code: { title: 'pessimista', lines: ['BEGIN;', 'SELECT estoque FROM produtos WHERE id = 7 FOR UPDATE;  -- trava', 'UPDATE produtos SET estoque = estoque - 1 WHERE id = 7;', 'COMMIT;  -- libera', '# a segunda transação esperou o COMMIT'] },
    },
  },
  {
    title: 'Otimista',
    narration:
      'O lock otimista assume que conflito é raro. Ninguém trava nada: cada linha tem uma coluna de versão. O UPDATE só funciona se a versão ainda for a que você leu. Se zero linhas forem afetadas, alguém mudou antes, e você tenta de novo.',
    scene: {
      code: { title: 'otimista', lines: ['SELECT estoque, version FROM produtos WHERE id = 7;  -- 10, v3', 'UPDATE produtos SET estoque = 9, version = 4', '  WHERE id = 7 AND version = 3;', '< UPDATE 0   -- alguém já gravou a v4', '# releia e tente de novo'] },
    },
  },
  {
    title: 'Quando',
    narration:
      'Use otimista quando conflitos são raros, como editar um perfil. Use pessimista quando são frequentes e caros, como vender o último ingresso de um show disputado.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Otimista', desc: 'Pouca disputa. Sem travas, com retry. Ex.: edição de cadastro.', color: 'green' },
        { title: 'Pessimista', desc: 'Muita disputa. Trava a linha. Ex.: último assento, saldo.', color: 'red' },
      ],
    },
  },
], [
  ty('No lock otimista, que coluna normalmente se compara no UPDATE?', ['version', 'versao', 'versão'], 'A coluna version.'),
  ty('Qual cláusula SQL trava a linha lida no lock pessimista? (duas palavras)', ['for update'], 'SELECT … FOR UPDATE.', { terminal: true }),
  ch('Venda de ingressos para um show muito disputado. Qual estratégia tende a ser melhor?', ['Pessimista', 'Otimista', 'Nenhum controle', 'Somente cache'], 'Muita contenção faria o otimista falhar e repetir sem parar.'),
]);

/* 11. Federation -------------------------------------------------- */
const federation = lesson('banco · federation', [
  {
    title: 'Um banco só',
    narration:
      'No começo, usuários, produtos e pedidos moram no mesmo banco. Conforme o sistema cresce, todas essas cargas disputam a mesma CPU, a mesma memória e as mesmas conexões.',
    scene: {
      nodes: [N('api', 15, 50, 'API', { icon: 'server' }), DB('db', 70, 50, 'banco único', { fill: 0.9, hot: true, sub: 'usuários · produtos · pedidos' })],
      links: [L('api', 'db')],
      packets: [P('api', 'db', 0, 600), P('api', 'db', 400, 1000, { color: 'purple' }), P('api', 'db', 800, 1400, { color: 'green' })],
      h: 220,
    },
  },
  {
    title: 'Por função',
    narration:
      'Federation divide o banco por função: um banco para usuários, outro para produtos, outro para pedidos. Cada um fica menor, pode ser tunado e escalado separadamente, e uma carga não derruba a outra.',
    scene: {
      nodes: [N('api', 12, 50, 'API', { icon: 'server' }), DB('u', 60, 15, 'usuários', { color: 'blue' }), DB('p', 85, 50, 'produtos', { color: 'purple' }), DB('o', 60, 85, 'pedidos', { color: 'green' })],
      links: [L('api', 'u'), L('api', 'p'), L('api', 'o')],
      packets: [P('api', 'u', 0, 700, { color: 'blue' }), P('api', 'p', 400, 1100, { color: 'purple' }), P('api', 'o', 800, 1500, { color: 'green' })],
    },
  },
  {
    title: 'Custos',
    narration:
      'O preço: não dá mais para fazer JOIN entre usuários e pedidos no banco. A junção vira responsabilidade da aplicação, e transações entre bancos ficam difíceis. Federation é o primeiro passo em direção aos microserviços.',
    scene: {
      callout: ['red', 'JOIN entre bancos diferentes → feito na aplicação. Transação entre bancos → difícil.'],
      cols: 2, hi: -1,
      cards: [
        { title: 'Ganhos', desc: 'Menos carga por banco, cache mais eficiente, escala independente.', color: 'green' },
        { title: 'Custos', desc: 'Sem JOIN entre domínios, mais conexões, consistência entre bancos.', color: 'red' },
      ],
    },
  },
], [
  ch('O que é federation de banco de dados?', ['Separar bancos por função ou domínio', 'Dividir uma tabela por intervalo de datas', 'Replicar o banco em várias regiões', 'Criar índices em todas as colunas'], 'Ex.: banco de usuários, de produtos e de pedidos.'),
  ch('Qual o principal custo da federation?', ['JOINs entre domínios precisam ser feitos na aplicação', 'Os bancos ficam maiores', 'As leituras ficam impossíveis', 'Não é mais possível usar SQL'], 'Os dados relacionados estão em bancos diferentes.'),
  ch('Federation x Sharding: qual afirmação é correta?', ['Federation divide por função; sharding divide os dados de uma mesma tabela', 'São a mesma coisa', 'Sharding divide por função', 'Federation só existe em NoSQL'], 'Funcional x horizontal.'),
]);

/* 12. Locks -------------------------------------------------------- */
const locks = lesson('concorrência · locks', [
  {
    title: 'Shared x Exclusive',
    narration:
      'Locks controlam o acesso simultâneo. Um lock compartilhado, de leitura, permite que vários leiam ao mesmo tempo. Um lock exclusivo, de escrita, bloqueia todos os outros até terminar.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Shared (S)', desc: 'Vários leitores juntos. Bloqueia escritores.', color: 'blue', icon: 'user' },
        { title: 'Exclusive (X)', desc: 'Um escritor por vez. Bloqueia todos.', color: 'red', icon: 'lock' },
      ],
    },
  },
  {
    title: 'Granularidade',
    narration:
      'O lock pode travar uma linha, uma página ou a tabela inteira. Travar só a linha permite mais concorrência; travar a tabela é mais simples, mas faz todo mundo esperar.',
    scene: {
      loop: 4500, cols: 3,
      cards: [
        { title: 'Linha', desc: 'Máxima concorrência.', color: 'green' },
        { title: 'Página', desc: 'Meio-termo.', color: 'yellow' },
        { title: 'Tabela', desc: 'Simples, mas trava tudo.', color: 'red' },
      ],
    },
  },
  {
    title: 'Deadlock',
    narration:
      'O perigo é o deadlock. A transação um trava a linha A e quer a B. A transação dois trava a B e quer a A. Uma espera a outra para sempre. O banco detecta e mata uma delas.',
    scene: {
      nodes: [N('t1', 20, 25, 'T1', { icon: 'cpu', color: 'purple', danger: true }), N('t2', 20, 78, 'T2', { icon: 'cpu', color: 'cyan', danger: true }), C('a', 75, 25, 'linha A', { color: 'purple', on: true }), C('b', 75, 78, 'linha B', { color: 'cyan', on: true })],
      links: [L('t1', 'a', { color: 'purple', label: 'tem' }), L('t2', 'b', { color: 'cyan', label: 'tem' }), L('t1', 'b', { cut: true }), L('t2', 'a', { cut: true })],
      callout: ['red', 'Cada uma segura o que a outra precisa: deadlock.'],
    },
  },
  {
    title: 'Evitar',
    narration:
      'Para evitar deadlocks: trave os recursos sempre na mesma ordem, mantenha transações curtas e use timeouts. E trate o erro de deadlock com retry na aplicação.',
    scene: {
      loop: 4500, cols: 3,
      cards: [
        { title: 'Mesma ordem', desc: 'Sempre A antes de B.', color: 'green' },
        { title: 'Transações curtas', desc: 'Menos tempo segurando locks.', color: 'blue' },
        { title: 'Timeout + retry', desc: 'Desista e tente de novo.', color: 'yellow' },
      ],
    },
  },
], [
  ty('Como se chama quando duas transações esperam uma pela outra para sempre?', ['deadlock'], 'Deadlock.'),
  ch('Qual lock permite vários leitores ao mesmo tempo?', ['Shared (compartilhado)', 'Exclusive', 'Table lock exclusivo', 'Nenhum'], 'Leitores não se bloqueiam entre si.'),
  ch('Qual prática ajuda a evitar deadlocks?', ['Travar recursos sempre na mesma ordem', 'Transações bem longas', 'Travar a tabela inteira sempre', 'Desligar o detector de deadlock'], 'Ordem consistente elimina a espera circular.'),
]);

export const sd02Lessons = [
  meta('intro-bancos', 'Introdução a Bancos de Dados', 'O que é um banco e por que todo sistema precisa de um.', intro),
  meta('acid', 'ACID', 'Garantias de uma transação: atomicidade, consistência, isolamento e durabilidade.', acid),
  meta('base', 'BASE', 'Troca consistência imediata por disponibilidade e escala.', base),
  meta('dbs', 'DBs', 'Tipos de banco e quando cada um se encaixa.', dbs),
  meta('sharding', 'Sharding', 'Dividir os dados entre vários servidores.', sharding),
  meta('particoes-logicas', 'Partições lógicas', 'Separar os dados em grupos lógicos.', particoes),
  meta('cap', 'Teorema CAP', 'Consistência vs. disponibilidade quando a rede falha.', cap),
  meta('otimizacoes', 'Otimizações de Bancos de Dados', 'Índices e consultas melhores.', otimizacoes),
  meta('reads-writes', 'Reads, Writes e Gargalos', 'Carga de leitura, escrita e onde o banco engasga.', rw),
  meta('locks-otimistas', 'Locks Otimistas e Pessimistas', 'Duas formas de evitar sobrescrita concorrente.', locksOP),
  meta('federation', 'Federation', 'Separar bancos por função.', federation),
  meta('locks', 'Locks', 'Controle de acesso a dados usados ao mesmo tempo.', locks),
];

export const sd02Challenge: Question[] = [
  ch('Seu banco tem 95% de leituras e a CPU está no limite. Primeiro passo mais barato?', ['Adicionar read replicas (e/ou cache)', 'Fazer sharding imediatamente', 'Trocar para um banco de grafo', 'Remover todos os índices'], 'Réplicas e cache aliviam leituras sem reescrever o sistema.'),
  ty('8 shards, sharding por hash % 8, hash = 21. Qual shard?', ['5', 'shard 5'], '21 % 8 = 5.', { placeholder: 'número' }),
  ch('Uma transferência debitou A, mas o servidor caiu antes de creditar B. Qual garantia ACID evita esse estado?', ['Atomicidade', 'Durabilidade', 'Isolamento', 'Particionamento'], 'Tudo ou nada: o débito é desfeito.'),
  ch('Durante uma partição de rede, seu sistema prefere responder com dados possivelmente velhos. Ele é…', ['AP', 'CP', 'CA', 'ACID'], 'Disponibilidade acima de consistência.'),
  ty('Qual comando cria um índice? (duas palavras)', ['create index'], 'CREATE INDEX.', { terminal: true }),
];
