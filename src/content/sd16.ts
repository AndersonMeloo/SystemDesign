import type { Question } from '../data/types';
import { L, N, P, U, ch, lesson, meta, ty } from './kit';

const requirements = lesson('planejamento · requisitos', [
  {
    title: 'Funcionais',
    narration:
      'Requisitos funcionais dizem o que o sistema faz: o usuário encurta uma URL, o link redireciona, o usuário vê quantos cliques teve. São as funcionalidades.',
    scene: {
      loop: 4500, cols: 3,
      cards: [
        { title: 'Encurtar', desc: 'POST /urls → código curto.', color: 'green' },
        { title: 'Redirecionar', desc: 'GET /abc12 → 301.', color: 'blue' },
        { title: 'Estatísticas', desc: 'Cliques por link.', color: 'purple' },
      ],
    },
  },
  {
    title: 'Não funcionais',
    narration:
      'Requisitos não funcionais dizem como o sistema deve se comportar: latência abaixo de cem milissegundos, disponibilidade de 99,9 por cento, aguentar dez mil requisições por segundo, consistência, segurança e custo. São eles que definem a arquitetura.',
    scene: {
      loop: 7500, cols: 5,
      cards: [
        { title: 'Latência', desc: 'p99 < 100 ms', color: 'blue' },
        { title: 'Disponibilidade', desc: '99,9%', color: 'green' },
        { title: 'Escala', desc: '10k req/s', color: 'orange' },
        { title: 'Consistência', desc: 'forte ou eventual?', color: 'purple' },
        { title: 'Custo', desc: 'orçamento', color: 'yellow' },
      ],
    },
  },
  {
    title: 'Perguntar',
    narration:
      'Em uma entrevista ou projeto real, o primeiro passo é perguntar: quantos usuários? Qual a proporção de leitura e escrita? Pode perder dados? Pode mostrar dado desatualizado? As respostas mudam completamente o desenho.',
    scene: {
      code: { title: 'perguntas', lines: ['# quantos usuários ativos por dia?', '# leitura : escrita?', '# qual a latência aceitável?', '# o dado pode ficar desatualizado por alguns segundos?', '# por quanto tempo guardamos os dados?'] },
    },
  },
], [
  ch('"O sistema deve responder em menos de 200 ms" é um requisito…', ['Não funcional', 'Funcional', 'Opcional', 'De interface'], 'Descreve qualidade, não funcionalidade.'),
  ch('"O usuário pode cancelar um pedido" é um requisito…', ['Funcional', 'Não funcional', 'De infraestrutura', 'De latência'], 'É uma funcionalidade.'),
  ch('Qual o primeiro passo ao desenhar um sistema?', ['Esclarecer requisitos e escala', 'Escolher o banco', 'Criar os microserviços', 'Configurar o Kubernetes'], 'Perguntar antes de desenhar.'),
]);

const sla = lesson('planejamento · SLA', [
  {
    title: 'SLI, SLO, SLA',
    narration:
      'SLI é a métrica medida, como a porcentagem de requisições com sucesso. SLO é a meta interna para essa métrica, por exemplo 99,9 por cento. SLA é o contrato com o cliente, com multa se não for cumprido, e costuma ser mais folgado que o SLO.',
    scene: {
      cols: 3, loop: 4500,
      cards: [
        { title: 'SLI', desc: 'O que se mede: % de sucesso, latência.', color: 'blue', tag: 'indicador' },
        { title: 'SLO', desc: 'A meta interna: 99,95%.', color: 'green', tag: 'objetivo' },
        { title: 'SLA', desc: 'O contrato: 99,9% ou crédito ao cliente.', color: 'orange', tag: 'acordo' },
      ],
    },
  },
  {
    title: 'Os noves',
    narration:
      'Cada nove a mais reduz drasticamente o tempo de queda permitido. 99 por cento permite três dias e meio fora do ar por ano. 99,9 permite oito horas e quarenta e cinco minutos. 99,99, só cinquenta e dois minutos. E 99,999, cerca de cinco minutos.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: '99%', desc: '3,65 dias/ano', color: 'red' },
        { title: '99,9%', desc: '8h45min/ano', color: 'yellow' },
        { title: '99,99%', desc: '52min/ano', color: 'green' },
        { title: '99,999%', desc: '5min/ano', color: 'blue' },
      ],
    },
  },
  {
    title: 'Error budget',
    narration:
      'Com SLO de 99,9 por cento, você tem um orçamento de erro de 0,1 por cento. Enquanto sobra orçamento, o time pode arriscar deploys e mudanças. Se o orçamento acaba, o foco vira estabilidade.',
    scene: {
      big: { label: 'error budget restante no mês', value: '27 min', tone: 'green' },
      meters: [{ label: 'orçamento de erro consumido', value: 38 }],
    },
  },
], [
  ty('Qual sigla representa a meta interna de confiabilidade?', ['slo'], 'SLO.'),
  ch('Quanto tempo fora do ar por ano permite 99,9%?', ['Cerca de 8h45min', 'Cerca de 52 min', 'Cerca de 3,6 dias', 'Cerca de 5 min'], '0,1% de 8.760 h ≈ 8,76 h.'),
  ch('Por que o SLA costuma ser mais folgado que o SLO?', ['Para ter margem antes de pagar multas ao cliente', 'Porque o SLA não é medido', 'Porque o SLO é público', 'Não há motivo'], 'O SLO protege o SLA.'),
]);

const little = lesson('planejamento · Little', [
  {
    title: 'A lei',
    narration:
      'A lei de Little relaciona três números de qualquer sistema estável. O número médio de itens dentro do sistema, L, é igual à taxa de chegada, lambda, vezes o tempo médio que cada item fica lá dentro, W.',
    scene: {
      big: { label: 'Lei de Little', value: 'L = λ × W' },
      cols: 3, hi: -1,
      cards: [
        { title: 'L', desc: 'Itens em andamento (concorrência).', color: 'orange' },
        { title: 'λ', desc: 'Taxa de chegada (req/s).', color: 'blue' },
        { title: 'W', desc: 'Tempo médio no sistema (s).', color: 'green' },
      ],
    },
  },
  {
    title: 'Exemplo',
    narration:
      'Uma API recebe cem requisições por segundo, e cada uma leva duzentos milissegundos. Então, em média, existem cem vezes zero vírgula dois, ou seja, vinte requisições em andamento ao mesmo tempo. Isso dimensiona threads e conexões.',
    scene: {
      big: { label: '100 req/s × 0,2 s', value: '20 em andamento', tone: 'green' },
      nodes: [U('u', 10, 50, '100 req/s'), N('api', 55, 50, 'API', { icon: 'server', sub: '20 simultâneas' }), N('ok', 90, 50, 'resposta', { icon: 'check', color: 'green', sub: '200 ms' })],
      links: [L('u', 'api'), L('api', 'ok')],
      packets: [P('u', 'api', 0, 400), P('u', 'api', 200, 600), P('u', 'api', 400, 800), P('api', 'ok', 800, 1200, { color: 'green' })],
      h: 180,
    },
  },
  {
    title: 'Latência sobe',
    narration:
      'Agora o banco ficou lento e cada requisição leva dois segundos. Com a mesma taxa, são duzentas requisições em andamento. Se o pool tem só cinquenta conexões, as requisições começam a enfileirar e o sistema degrada.',
    scene: {
      big: { label: '100 req/s × 2 s', value: '200 em andamento', tone: 'red' },
      meters: [{ label: 'uso do pool de conexões (50)', value: 100 }],
      callout: ['red', 'Latência maior = mais concorrência para a mesma vazão.'],
    },
  },
], [
  ty('λ = 50 req/s e W = 0,4 s. Quantas requisições em andamento (L)?', ['20'], '50 × 0,4 = 20.', { placeholder: 'número' }),
  ty('L = 30 e W = 0,5 s. Qual a vazão λ em req/s?', ['60'], 'λ = L / W = 30 / 0,5 = 60.', { placeholder: 'número' }),
  ch('Se a latência dobra e a taxa de chegada se mantém, a concorrência…', ['Dobra', 'Cai pela metade', 'Fica igual', 'Zera'], 'L = λ × W.'),
]);

const envelope = lesson('planejamento · estimativas', [
  {
    title: 'De DAU a QPS',
    narration:
      'Estimativas de guardanapo transformam usuários em carga. Dez milhões de usuários ativos por dia, fazendo dez requisições cada, dão cem milhões por dia. Dividindo pelos 86.400 segundos de um dia, cerca de 1.200 requisições por segundo.',
    scene: {
      code: { title: 'conta de guardanapo', lines: ['DAU               = 10.000.000', 'req por usuário   = 10/dia', 'req/dia           = 100.000.000', 'segundos/dia      ≈ 86.400  (~100.000 para conta rápida)', 'QPS médio         ≈ 1.160 req/s', 'QPS de pico (×3)  ≈ 3.500 req/s'] },
    },
  },
  {
    title: 'Storage',
    narration:
      'O armazenamento segue a mesma lógica: um milhão de posts por dia, de um kilobyte cada, dão um gigabyte por dia, cerca de 365 gigabytes por ano. Em cinco anos, quase dois terabytes, sem contar réplicas e índices.',
    scene: {
      code: { title: 'storage', lines: ['posts/dia   = 1.000.000', 'tamanho     = 1 KB', 'por dia     = 1 GB', 'por ano     ≈ 365 GB', '5 anos      ≈ 1,8 TB  (× 3 réplicas ≈ 5,5 TB)'] },
    },
  },
  {
    title: 'Números úteis',
    narration:
      'Vale decorar ordens de grandeza: ler da memória leva nanossegundos, de um SSD dezenas de microssegundos, uma ida e volta no mesmo datacenter meio milissegundo, e atravessar continentes uns cento e cinquenta milissegundos.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'Memória', desc: '~100 ns', color: 'green' },
        { title: 'SSD', desc: '~100 µs', color: 'blue' },
        { title: 'Mesmo datacenter', desc: '~0,5 ms', color: 'yellow' },
        { title: 'Entre continentes', desc: '~150 ms', color: 'red' },
      ],
    },
  },
], [
  ty('1.000.000 DAU × 20 requisições/dia ÷ 100.000 s (conta rápida). Quantas req/s?', ['200'], '20.000.000 / 100.000 = 200.', { placeholder: 'número' }),
  ty('2.000.000 fotos/dia de 500 KB. Quantos GB por dia?', ['1000', '1.000', '1000 gb', '1 tb'], '2M × 0,5 MB = 1.000.000 MB ≈ 1.000 GB.', { placeholder: 'GB' }),
  ch('O que é mais rápido?', ['Ler da memória RAM', 'Ler de um SSD', 'Ida e volta no datacenter', 'Requisição entre continentes'], 'Nanossegundos.'),
]);

export const sd16Lessons = [
  meta('requirements', 'Requirements', 'O que o sistema faz e com que qualidade.', requirements),
  meta('sla', 'SLA', 'O nível de serviço prometido, como uptime.', sla),
  meta('little', "Little's Law", 'Concorrência, vazão e tempo de resposta.', little),
  meta('back-of-envelope', 'Estimativas back-of-the-envelope', 'Contas rápidas de tráfego, storage e custo.', envelope),
];

export const sd16Challenge: Question[] = [
  ty('λ = 200 req/s e W = 0,25 s. L = ?', ['50'], '200 × 0,25 = 50.', { placeholder: 'número' }),
  ch('Quanto tempo fora do ar por ano permite 99,99%?', ['~52 minutos', '~8h45min', '~5 minutos', '~3,6 dias'], 'Quatro noves.'),
  ty('5.000.000 DAU × 4 req/dia ÷ 100.000 s. QPS médio?', ['200'], '20.000.000 / 100.000 = 200.', { placeholder: 'número' }),
  ch('"Dados podem ficar até 5 s desatualizados" é um requisito…', ['Não funcional (consistência)', 'Funcional', 'De interface', 'Irrelevante'], 'Define consistência eventual aceitável.'),
];
