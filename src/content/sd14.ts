import type { Question } from '../data/types';
import { C, DB, L, N, P, T, U, ch, lesson, meta, ty } from './kit';

/* 1. Alto nível ---------------------------------------------------- */
const altoNivel = lesson('arquitetura · HLD', [
  {
    title: 'Requisitos primeiro',
    narration:
      'Um design de alto nível começa pelos requisitos, não pelas ferramentas. O que o sistema faz? Quantos usuários? Quanto pode demorar? Só depois disso desenhamos as caixas.',
    scene: {
      loop: 4500, cols: 3,
      cards: [
        { title: 'Funcionais', desc: 'Encurtar URL, redirecionar.', color: 'green' },
        { title: 'Escala', desc: '100M URLs/mês, 10:1 leitura.', color: 'yellow' },
        { title: 'Qualidade', desc: 'p99 < 100 ms, 99,9% uptime.', color: 'blue' },
      ],
    },
  },
  {
    title: 'As caixas',
    narration:
      'Em seguida, as grandes peças e o caminho de uma requisição: cliente, balanceador, serviço, cache e banco. Nada de detalhe de código, só como os dados fluem.',
    scene: {
      h: 260,
      nodes: [U('u', 6, 50), N('lb', 26, 50, 'LB', { icon: 'layers', color: 'green' }), N('api', 48, 50, 'URL service', { icon: 'server' }), N('c', 72, 20, 'Cache', { icon: 'zap', color: 'red' }), DB('db', 72, 82, 'banco'), N('id', 92, 50, 'Sequencer', { icon: 'cpu', color: 'yellow' })],
      links: [L('u', 'lb'), L('lb', 'api'), L('api', 'c'), L('api', 'db'), L('api', 'id', { dashed: true })],
      packets: [P('u', 'lb', 0, 500), P('lb', 'api', 500, 900), P('api', 'c', 900, 1300, { color: 'red' }), P('c', 'api', 1300, 1700, { color: 'green', label: 'hit' })],
    },
  },
  {
    title: 'Iterar',
    narration:
      'Por fim, procure os gargalos e os pontos únicos de falha, e itere: adicione réplicas, cache, filas ou partições onde os números pedirem. Um bom design explica o porquê de cada caixa.',
    scene: {
      callout: ['purple', 'Requisitos → estimativas → caixas → gargalos → iterar.'],
      loop: 7500, cols: 5,
      cards: [
        { title: '1', desc: 'Requisitos', color: 'green' },
        { title: '2', desc: 'Estimativas', color: 'yellow' },
        { title: '3', desc: 'Caixas e fluxo', color: 'blue' },
        { title: '4', desc: 'Gargalos', color: 'red' },
        { title: '5', desc: 'Iterar', color: 'purple' },
      ],
    },
  },
], [
  ch('Por onde começar um design de alto nível?', ['Pelos requisitos funcionais e não funcionais', 'Escolhendo o banco de dados', 'Pelo código', 'Pelo layout das telas'], 'Ferramenta vem depois do problema.'),
  ch('O que um HLD deve mostrar?', ['Os grandes componentes e como os dados fluem entre eles', 'Cada classe e método', 'O schema completo do banco', 'O CSS do site'], 'Visão de caixas e setas.'),
  ty('Qual sigla em inglês designa o design de alto nível?', ['hld', 'high level design', 'high-level design'], 'HLD.'),
]);

/* 2. Anti-patterns ------------------------------------------------- */
const antiPatterns = lesson('arquitetura · anti-patterns', [
  {
    title: 'Banco compartilhado',
    narration:
      'Um anti-pattern comum: vários serviços lendo e escrevendo nas mesmas tabelas. Qualquer mudança de schema quebra todo mundo, e ninguém sabe quem é o dono do dado.',
    scene: {
      nodes: [N('a', 15, 20, 'Pedidos', { icon: 'server' }), N('b', 15, 50, 'Estoque', { icon: 'server' }), N('c', 15, 80, 'Relatórios', { icon: 'server' }), DB('db', 75, 50, 'banco único', { danger: true })],
      links: [L('a', 'db', { color: 'red' }), L('b', 'db', { color: 'red' }), L('c', 'db', { color: 'red' })],
      callout: ['red', 'Acoplamento escondido pelo banco.'],
    },
  },
  {
    title: 'Monolito distribuído',
    narration:
      'Outro é o monolito distribuído: microserviços que precisam ser publicados juntos e se chamam em cadeia síncrona para tudo. Você paga a complexidade da rede sem ganhar a independência.',
    scene: {
      nodes: [N('a', 10, 50, 'A', { icon: 'server' }), N('b', 35, 50, 'B', { icon: 'server' }), N('c', 60, 50, 'C', { icon: 'server' }), N('d', 85, 50, 'D', { icon: 'server', danger: true, sub: 'lento' })],
      links: [L('a', 'b'), L('b', 'c'), L('c', 'd')],
      packets: [P('a', 'b', 0, 400), P('b', 'c', 400, 800), P('c', 'd', 800, 1200)],
      h: 180,
      callout: ['red', 'Se D fica lento, A, B e C ficam lentos também.'],
    },
  },
  {
    title: 'Outros',
    narration:
      'Atenção também a: chamadas sem timeout, que travam threads; retries sem backoff, que viram uma tempestade de requisições; serviços deus que fazem tudo; e otimização prematura, como microserviços para um time de três pessoas.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'Sem timeout', desc: 'Threads presas esperando.', color: 'red' },
        { title: 'Retry storm', desc: 'Retries sem backoff derrubam tudo.', color: 'orange' },
        { title: 'God service', desc: 'Um serviço faz tudo.', color: 'yellow' },
        { title: 'Prematuro', desc: 'Complexidade antes da necessidade.', color: 'purple' },
      ],
    },
  },
], [
  ch('Por que vários serviços compartilhando o mesmo banco é um anti-pattern?', ['Cria acoplamento: mudanças de schema quebram todos', 'Porque bancos não aceitam várias conexões', 'Porque fica mais barato', 'Não é um anti-pattern'], 'Cada serviço deveria ser dono dos seus dados.'),
  ch('O que caracteriza um monolito distribuído?', ['Serviços que precisam ser publicados juntos e dependem em cadeia', 'Um único processo bem modular', 'Serviços totalmente independentes', 'Um sistema sem banco'], 'Pior dos dois mundos.'),
  ty('Como se chama a técnica de aumentar o intervalo entre retries? (backoff …)', ['exponencial', 'exponential', 'backoff exponencial', 'exponential backoff'], 'Backoff exponencial.'),
]);

/* 3. Multi-tier ---------------------------------------------------- */
const multiTier = lesson('arquitetura · camadas', [
  {
    title: 'Três camadas',
    narration:
      'A arquitetura multi-tier separa o sistema em camadas. Apresentação, que é a interface. Aplicação, com as regras de negócio. E dados, onde a informação é guardada.',
    scene: {
      nodes: [N('p', 15, 50, 'Apresentação', { icon: 'user', color: 'blue', sub: 'web / app' }), N('a', 50, 50, 'Aplicação', { icon: 'server', color: 'orange', sub: 'regras' }), DB('d', 85, 50, 'Dados', { color: 'green' })],
      links: [L('p', 'a', { dashed: true }), L('a', 'd', { dashed: true })],
      packets: [P('p', 'a', 0, 700), P('a', 'd', 700, 1400, { color: 'green' }), P('d', 'a', 1500, 2000, { color: 'green' }), P('a', 'p', 2000, 2600, { color: 'blue' })],
      h: 200,
    },
  },
  {
    title: 'Escalar por camada',
    narration:
      'A vantagem é que cada camada escala e evolui separadamente. O front vai para uma CDN, a aplicação ganha mais instâncias atrás de um balanceador, e os dados ganham réplicas.',
    scene: {
      h: 280,
      nodes: [N('p', 12, 50, 'CDN + front', { icon: 'layers', color: 'blue' }), N('lb', 34, 50, 'LB', { icon: 'layers', color: 'green' }), N('a1', 58, 20, 'App', { icon: 'server' }), N('a2', 58, 50, 'App', { icon: 'server' }), N('a3', 58, 80, 'App', { icon: 'server' }), DB('d', 86, 35, 'primary', { color: 'green' }), DB('r', 86, 80, 'réplica', { color: 'green' })],
      links: [L('p', 'lb'), L('lb', 'a1'), L('lb', 'a2'), L('lb', 'a3'), L('a1', 'd'), L('a2', 'd'), L('a3', 'r'), L('d', 'r', { dashed: true })],
    },
  },
  {
    title: 'Regra',
    narration:
      'A regra de ouro: cada camada só conversa com a vizinha. A interface nunca acessa o banco direto. Isso mantém as regras de negócio em um lugar só e protege os dados.',
    scene: {
      nodes: [N('p', 15, 50, 'Apresentação', { icon: 'user', color: 'blue' }), N('a', 50, 50, 'Aplicação', { icon: 'server' }), DB('d', 85, 50, 'Dados', { color: 'green' })],
      links: [L('p', 'a'), L('a', 'd'), L('p', 'd', { cut: true })],
      h: 200,
    },
  },
], [
  ch('Quais são as três camadas clássicas?', ['Apresentação, aplicação e dados', 'Cliente, DNS e CDN', 'Cache, fila e banco', 'Front, back e DevOps'], 'Interface, negócio e persistência.'),
  ch('A interface pode consultar o banco direto?', ['Não, deve passar pela camada de aplicação', 'Sim, é mais rápido', 'Só para leituras', 'Só em produção'], 'Cada camada fala com a vizinha.'),
  ch('Qual vantagem principal do multi-tier?', ['Escalar e evoluir cada camada de forma independente', 'Eliminar a necessidade de banco', 'Deixar tudo em um único processo', 'Dispensar testes'], 'Separação de responsabilidades.'),
]);

/* 4. BFF ----------------------------------------------------------- */
const bff = lesson('arquitetura · BFF', [
  {
    title: 'Necessidades diferentes',
    narration:
      'O app mobile quer respostas pequenas para economizar bateria e dados. A web quer telas ricas com muitos campos. Uma API genérica para os dois acaba ruim para ambos.',
    scene: {
      nodes: [U('m', 10, 25, 'mobile'), U('w', 10, 75, 'web'), N('api', 50, 50, 'API genérica', { icon: 'server', sub: 'resposta de 80 KB' }), N('s', 88, 50, 'Serviços', { icon: 'layers' })],
      links: [L('m', 'api'), L('w', 'api'), L('api', 's')],
      packets: [P('api', 'm', 0, 900, { color: 'red', label: '80 KB' })],
      callout: ['yellow', 'O mobile baixa campos que nem mostra.'],
    },
  },
  {
    title: 'Um backend por front',
    narration:
      'O Backend for Frontend cria um backend específico para cada interface. O BFF mobile agrega chamadas a vários serviços e devolve exatamente o que a tela precisa, em uma única resposta.',
    scene: {
      nodes: [U('m', 8, 25, 'mobile'), U('w', 8, 75, 'web'), N('bm', 40, 25, 'BFF mobile', { icon: 'server', color: 'pink' }), N('bw', 40, 75, 'BFF web', { icon: 'server', color: 'blue' }), N('s1', 82, 15, 'usuários', { icon: 'server' }), N('s2', 82, 50, 'pedidos', { icon: 'server' }), N('s3', 82, 85, 'catálogo', { icon: 'server' })],
      links: [L('m', 'bm'), L('w', 'bw'), L('bm', 's1'), L('bm', 's2'), L('bw', 's1'), L('bw', 's2'), L('bw', 's3')],
      packets: [P('bm', 's1', 0, 500, { color: 'pink' }), P('bm', 's2', 0, 500, { color: 'pink' }), P('bm', 'm', 800, 1300, { color: 'green', label: '6 KB' })],
    },
  },
  {
    title: 'Dono',
    narration:
      'Normalmente o próprio time do front é dono do seu BFF, e pode mudá-lo sem esperar ninguém. O cuidado é não duplicar regra de negócio: o BFF agrega e formata, a regra fica nos serviços.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'BFF faz', desc: 'Agregar, formatar, adaptar ao dispositivo.', color: 'green' },
        { title: 'BFF não faz', desc: 'Regra de negócio duplicada.', color: 'red' },
      ],
    },
  },
], [
  ty('O que significa a sigla BFF? (em inglês)', ['backend for frontend', 'backend for front-end', 'backends for frontends'], 'Backend for Frontend.'),
  ch('Qual problema o BFF resolve?', ['Clientes diferentes com necessidades diferentes de dados', 'Falta de banco de dados', 'Ids duplicados', 'DNS lento'], 'Uma API sob medida para cada front.'),
  ch('Onde deve ficar a regra de negócio?', ['Nos serviços de domínio, não no BFF', 'Em cada BFF, duplicada', 'No app mobile', 'No CDN'], 'BFF agrega e formata.'),
]);

/* 5. Service Mesh -------------------------------------------------- */
const mesh = lesson('arquitetura · service mesh', [
  {
    title: 'O problema',
    narration:
      'Com dezenas de microserviços, cada um precisa de retries, timeouts, criptografia entre serviços, métricas e tracing. Implementar isso em cada linguagem e em cada serviço é repetitivo e inconsistente.',
    scene: {
      loop: 6000, cols: 3,
      cards: [
        { title: 'Retries / timeouts', desc: 'Em todo serviço?', color: 'yellow' },
        { title: 'mTLS', desc: 'Criptografia serviço a serviço.', color: 'green' },
        { title: 'Observabilidade', desc: 'Métricas e tracing.', color: 'blue' },
      ],
    },
  },
  {
    title: 'Sidecar',
    narration:
      'O service mesh coloca um proxy, o sidecar, ao lado de cada serviço. Todo o tráfego passa pelos proxies, que aplicam retries, mTLS e métricas sem mudar uma linha do código da aplicação.',
    scene: {
      nodes: [N('a', 12, 50, 'Serviço A', { icon: 'server' }), C('pa', 35, 50, 'proxy', { color: 'cyan', on: true }), C('pb', 65, 50, 'proxy', { color: 'cyan', on: true }), N('b', 88, 50, 'Serviço B', { icon: 'server' }), N('cp', 50, 12, 'Control plane', { icon: 'sliders', color: 'purple' })],
      links: [L('a', 'pa'), L('pa', 'pb', { color: 'green', label: 'mTLS' }), L('pb', 'b'), L('cp', 'pa', { dashed: true }), L('cp', 'pb', { dashed: true })],
      packets: [P('a', 'pa', 0, 400), P('pa', 'pb', 400, 1100, { color: 'green' }), P('pb', 'b', 1100, 1500)],
      h: 220,
    },
  },
  {
    title: 'Custos',
    narration:
      'Istio e Linkerd são os mais conhecidos, geralmente em Kubernetes. O preço: mais um componente para operar, mais latência por salto e uma curva de aprendizado alta. Vale para muitos serviços, não para três.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Ganha', desc: 'Políticas uniformes, mTLS, tracing, canary sem código.', color: 'green' },
        { title: 'Paga', desc: 'Complexidade operacional e latência extra.', color: 'red' },
      ],
    },
  },
], [
  ty('Como se chama o proxy que roda ao lado de cada serviço no mesh?', ['sidecar', 'side car', 'side-car'], 'Sidecar.'),
  ch('Qual destes é um service mesh?', ['Istio', 'Redis', 'Kafka', 'PostgreSQL'], 'Istio, Linkerd…'),
  ch('Qual o principal custo de um service mesh?', ['Complexidade operacional e latência extra', 'Impossibilidade de usar HTTP', 'Perda de dados', 'Exigir monolito'], 'Mais peças para operar.'),
]);

/* 6. Concorrência e paralelismo ----------------------------------- */
const concorrencia = lesson('execução · concorrência', [
  {
    title: 'Concorrência',
    narration:
      'Concorrência é lidar com várias tarefas ao mesmo tempo, alternando entre elas. Um único núcleo pode atender mil conexões, trocando de tarefa sempre que uma espera por rede ou disco.',
    scene: {
      nodes: [N('cpu', 50, 50, '1 núcleo', { icon: 'cpu', on: true }), C('a', 15, 20, 'tarefa A', { color: 'orange' }), C('b', 15, 50, 'tarefa B', { color: 'purple' }), C('c', 15, 80, 'tarefa C', { color: 'cyan' })],
      links: [L('a', 'cpu'), L('b', 'cpu'), L('c', 'cpu')],
      packets: [P('a', 'cpu', 0, 500), P('b', 'cpu', 700, 1200, { color: 'purple' }), P('c', 'cpu', 1400, 1900, { color: 'cyan' }), P('a', 'cpu', 2100, 2600)],
      callout: ['blue', 'Alterna entre as tarefas: concorrência.'],
    },
  },
  {
    title: 'Paralelismo',
    narration:
      'Paralelismo é executar várias tarefas literalmente ao mesmo tempo, em núcleos ou máquinas diferentes. Concorrência é sobre estrutura; paralelismo é sobre execução simultânea.',
    scene: {
      nodes: [C('a', 15, 20, 'tarefa A', { color: 'orange' }), C('b', 15, 50, 'tarefa B', { color: 'purple' }), C('c', 15, 80, 'tarefa C', { color: 'cyan' }), N('c1', 70, 20, 'núcleo 1', { icon: 'cpu', on: true }), N('c2', 70, 50, 'núcleo 2', { icon: 'cpu', on: true }), N('c3', 70, 80, 'núcleo 3', { icon: 'cpu', on: true })],
      links: [L('a', 'c1'), L('b', 'c2'), L('c', 'c3')],
      packets: [P('a', 'c1', 0, 700), P('b', 'c2', 0, 700, { color: 'purple' }), P('c', 'c3', 0, 700, { color: 'cyan' })],
      callout: ['green', 'Ao mesmo tempo, de verdade: paralelismo.'],
    },
  },
  {
    title: 'Race condition',
    narration:
      'O perigo é a condição de corrida: duas threads leem o contador como dez, somam um e gravam onze. O certo seria doze. Use operações atômicas, locks ou mensagens para coordenar o acesso a dados compartilhados.',
    scene: {
      code: { title: 'race condition', lines: ['thread 1: lê contador = 10', 'thread 2: lê contador = 10', 'thread 1: grava 11', 'thread 2: grava 11', '! esperado 12, ficou 11', '# solução: INCR atômico, lock ou fila'] },
    },
  },
], [
  ch('Qual frase descreve paralelismo?', ['Executar tarefas literalmente ao mesmo tempo em núcleos diferentes', 'Alternar entre tarefas em um único núcleo', 'Executar uma tarefa por vez sem esperas', 'Guardar tarefas em cache'], 'Simultaneidade real.'),
  ty('Como se chama o bug em que o resultado depende da ordem de execução das threads? (race …)', ['condition', 'race condition', 'condicao de corrida', 'condição de corrida'], 'Race condition.'),
  ch('Um servidor Node.js com um núcleo atendendo mil conexões é exemplo de…', ['Concorrência', 'Paralelismo', 'Sharding', 'Replicação'], 'I/O assíncrono em um único núcleo.'),
]);

/* 7. Event driven -------------------------------------------------- */
const eventDriven = lesson('arquitetura · eventos', [
  {
    title: 'Comando x evento',
    narration:
      'Em vez de o serviço de pedidos chamar estoque, e-mail e nota fiscal um por um, ele apenas publica um evento: pedido criado. Ele anuncia o que aconteceu, sem saber quem vai reagir.',
    scene: {
      nodes: [N('o', 12, 50, 'Pedidos', { icon: 'server' }), N('bus', 45, 50, 'Event bus', { icon: 'inbox', color: 'purple', on: true }), N('s', 85, 15, 'Estoque', { icon: 'server', color: 'green' }), N('e', 85, 50, 'E-mail', { icon: 'mail', color: 'blue' }), N('n', 85, 85, 'Nota fiscal', { icon: 'server', color: 'yellow' })],
      links: [L('o', 'bus'), L('bus', 's'), L('bus', 'e'), L('bus', 'n')],
      packets: [P('o', 'bus', 0, 600, { color: 'purple', label: 'pedido.criado' }), P('bus', 's', 700, 1300, { color: 'green' }), P('bus', 'e', 700, 1300, { color: 'blue' }), P('bus', 'n', 700, 1300, { color: 'yellow' })],
    },
  },
  {
    title: 'Desacoplar',
    narration:
      'Quer adicionar um serviço de fidelidade? Basta ele assinar o evento. O serviço de pedidos nem muda. Esse é o grande ganho: novos comportamentos sem mexer em quem produz o evento.',
    scene: {
      h: 360,
      nodes: [N('o', 12, 50, 'Pedidos', { icon: 'server' }), N('bus', 45, 50, 'Event bus', { icon: 'inbox', color: 'purple', on: true }), N('s', 85, 10, 'Estoque', { icon: 'server', color: 'green' }), N('e', 85, 38, 'E-mail', { icon: 'mail', color: 'blue' }), N('n', 85, 64, 'Nota fiscal', { icon: 'server', color: 'yellow' }), N('f', 85, 92, 'Fidelidade', { icon: 'check', color: 'pink', on: true, sub: 'novo!' })],
      links: [L('o', 'bus'), L('bus', 's'), L('bus', 'e'), L('bus', 'n'), L('bus', 'f', { color: 'pink' })],
      packets: [P('o', 'bus', 0, 600, { color: 'purple' }), P('bus', 'f', 700, 1300, { color: 'pink' })],
    },
  },
  {
    title: 'Custos',
    narration:
      'O preço: o fluxo fica implícito, espalhado em vários consumidores, e mais difícil de depurar. A consistência é eventual. E você precisa de tracing, idempotência e dead letter queues.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Ganha', desc: 'Baixo acoplamento, extensível, absorve picos.', color: 'green' },
        { title: 'Paga', desc: 'Fluxo difícil de seguir, consistência eventual, mais operação.', color: 'red' },
      ],
    },
  },
], [
  ch('Qual a diferença entre comando e evento?', ['Evento anuncia algo que aconteceu; comando pede que algo seja feito', 'São sinônimos', 'Evento é síncrono', 'Comando não tem destinatário'], '"pedido.criado" x "envie o e-mail".'),
  ch('Como adicionar um novo serviço que reage a pedidos criados?', ['Fazer ele assinar o evento, sem alterar o produtor', 'Alterar o serviço de pedidos para chamá-lo', 'Copiar o banco de pedidos', 'Criar um novo load balancer'], 'Pub/sub desacopla.'),
  ty('Padrão em que um evento é entregue a vários assinantes (sigla em inglês, com barra)', ['pub/sub', 'pubsub', 'pub-sub', 'publish/subscribe', 'publish subscribe'], 'Pub/sub.'),
]);

/* 8. Event sourcing ------------------------------------------------ */
const eventSourcing = lesson('dados · event sourcing', [
  {
    title: 'Guardar eventos',
    narration:
      'Normalmente guardamos só o estado atual: saldo igual a 70. No event sourcing, guardamos cada fato que aconteceu: conta aberta, depósito de cem, saque de trinta. O estado é consequência dos eventos.',
    scene: {
      code: { title: 'event store: conta 42', lines: ['1  ContaAberta      { }', '2  Depositado       { valor: 100 }', '3  Sacado           { valor: 30 }', '# estado atual = replay(eventos) = saldo 70'] },
    },
  },
  {
    title: 'Replay',
    narration:
      'Para saber o saldo, fazemos o replay: aplicamos os eventos em ordem. Isso dá auditoria completa, permite voltar no tempo e reconstruir visões novas a partir do histórico.',
    scene: {
      nodes: [C('e1', 12, 50, 'Aberta', { color: 'gray' }), C('e2', 35, 50, '+100', { color: 'green' }), C('e3', 58, 50, '−30', { color: 'red' }), N('st', 86, 50, 'Saldo', { icon: 'check', color: 'green', on: true, sub: 'R$ 70' })],
      links: [L('e1', 'e2', { dashed: true }), L('e2', 'e3', { dashed: true }), L('e3', 'st', { dashed: true })],
      packets: [P('e1', 'e2', 0, 600, { color: 'green' }), P('e2', 'e3', 600, 1200, { color: 'green' }), P('e3', 'st', 1200, 1800, { color: 'green' })],
      h: 180,
    },
  },
  {
    title: 'Snapshots',
    narration:
      'Com milhões de eventos, o replay fica lento. Usamos snapshots: de tempos em tempos salvamos o estado calculado e, depois, só aplicamos os eventos novos. Eventos nunca são apagados nem alterados; erros se corrigem com novos eventos.',
    scene: {
      cols: 3, hi: -1,
      cards: [
        { title: 'Snapshot', desc: 'Estado salvo no evento 10.000.', color: 'blue' },
        { title: '+ eventos novos', desc: 'Só os posteriores ao snapshot.', color: 'green' },
        { title: 'Append-only', desc: 'Corrigir = novo evento de estorno.', color: 'yellow' },
      ],
    },
  },
], [
  ch('No event sourcing, o que é a fonte da verdade?', ['A sequência de eventos', 'O estado atual em uma tabela', 'O cache', 'O log de erros'], 'O estado é derivado.'),
  ty('Eventos: +200, −50, +30. Qual o saldo final?', ['180'], '200 − 50 + 30 = 180.', { placeholder: 'número' }),
  ch('Como corrigir um evento errado?', ['Publicar um novo evento de correção', 'Editar o evento antigo', 'Apagar o evento', 'Reiniciar o banco'], 'O log é append-only.'),
]);

/* 9. CQRS ---------------------------------------------------------- */
const cqrs = lesson('dados · CQRS', [
  {
    title: 'Separar',
    narration:
      'CQRS, Command Query Responsibility Segregation, separa o modelo de escrita do modelo de leitura. Comandos alteram dados no modelo de escrita; consultas leem de um modelo otimizado só para leitura.',
    scene: {
      nodes: [U('u', 8, 50), N('cmd', 40, 22, 'Comandos', { icon: 'send', color: 'orange' }), N('qry', 40, 78, 'Consultas', { icon: 'inbox', color: 'green' }), DB('w', 80, 22, 'escrita', { color: 'orange' }), DB('r', 80, 78, 'leitura', { color: 'green' })],
      links: [L('u', 'cmd'), L('u', 'qry'), L('cmd', 'w'), L('qry', 'r'), L('w', 'r', { dashed: true, label: 'projeção' })],
      packets: [P('u', 'cmd', 0, 500), P('cmd', 'w', 500, 1000), P('w', 'r', 1100, 1900, { color: 'purple', label: 'evento' }), P('u', 'qry', 1500, 2000, { color: 'green' }), P('qry', 'r', 2000, 2500, { color: 'green' })],
    },
  },
  {
    title: 'Projeções',
    narration:
      'O modelo de leitura é alimentado por projeções: a cada mudança, um evento atualiza visões prontas para cada tela, como "pedidos do cliente com totais". A consulta vira uma leitura simples, sem JOIN pesado.',
    scene: {
      code: { title: 'projeção', lines: ['on PedidoCriado(e):', '  leitura.upsert("pedidos_por_cliente", e.clienteId, {', '    total_pedidos: +1,', '    valor_total: +e.valor', '  })', '# GET /clientes/7/resumo → 1 leitura, sem JOIN'] },
    },
  },
  {
    title: 'Quando usar',
    narration:
      'CQRS brilha quando leitura e escrita têm cargas e formatos muito diferentes, e combina bem com event sourcing. O custo é consistência eventual entre os modelos e mais código. Para um CRUD simples, é exagero.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Vale a pena', desc: 'Leitura muito maior que escrita, telas complexas, event sourcing.', color: 'green' },
        { title: 'Exagero', desc: 'CRUD simples, time pequeno, requisito de consistência forte na leitura.', color: 'red' },
      ],
    },
  },
], [
  ty('O que significa a letra Q em CQRS?', ['query', 'consulta'], 'Command Query Responsibility Segregation.'),
  ch('Como o modelo de leitura é atualizado no CQRS?', ['Por projeções alimentadas por eventos/mudanças', 'Pelo usuário manualmente', 'Por backup diário', 'Ele não é atualizado'], 'Assíncrono, eventual.'),
  ch('Qual o custo típico do CQRS?', ['Consistência eventual entre escrita e leitura', 'Impossibilidade de escrever', 'Perder transações', 'Não poder usar SQL'], 'A leitura pode estar alguns ms atrasada.'),
]);

/* 10. SAGA --------------------------------------------------------- */
const saga = lesson('distribuído · SAGA', [
  {
    title: 'O problema',
    narration:
      'Um pedido envolve três serviços, cada um com seu banco: pedidos, pagamento e estoque. Não existe uma transação ACID atravessando os três. Como garantir que ou tudo acontece, ou nada?',
    scene: {
      nodes: [N('o', 15, 50, 'Pedidos', { icon: 'server' }), N('p', 50, 50, 'Pagamento', { icon: 'server', color: 'green' }), N('e', 85, 50, 'Estoque', { icon: 'server', color: 'yellow' }), DB('d1', 15, 88, 'db', { w: 40 }), DB('d2', 50, 88, 'db', { w: 40 }), DB('d3', 85, 88, 'db', { w: 40 })],
      links: [L('o', 'p'), L('p', 'e'), L('o', 'd1'), L('p', 'd2'), L('e', 'd3')],
      h: 240,
    },
  },
  {
    title: 'Compensação',
    narration:
      'A saga divide o processo em passos locais, cada um com uma ação de compensação. Criou o pedido, cobrou o cartão, mas o estoque falhou? A saga executa as compensações ao contrário: estorna o pagamento e cancela o pedido.',
    scene: {
      loop: 4200,
      nodes: [N('o', 15, 40, 'Pedido criado', { icon: 'check', color: 'green' }), N('p', 50, 40, 'Pagamento ok', { icon: 'check', color: 'green' }), N('e', 85, 40, 'Estoque', { icon: 'x', danger: true, sub: 'sem item' }), T('c1', 50, 85, '↩ estornar', { color: 'red' }), T('c2', 18, 85, '↩ cancelar', { color: 'red' })],
      links: [L('o', 'p'), L('p', 'e')],
      packets: [P('o', 'p', 0, 600, { color: 'green' }), P('p', 'e', 700, 1300, { color: 'green' }), P('e', 'p', 1700, 2400, { color: 'red', label: 'compensar' }), P('p', 'o', 2600, 3300, { color: 'red', label: 'compensar' })],
    },
  },
  {
    title: 'Coreografia x orquestração',
    narration:
      'Na coreografia, cada serviço reage a eventos do anterior, sem chefe. Na orquestração, um orquestrador central diz quem faz o quê e trata as falhas. Coreografia é mais desacoplada; orquestração é mais fácil de entender e monitorar.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Coreografia', desc: 'Eventos entre serviços. Sem ponto central, fluxo implícito.', color: 'purple' },
        { title: 'Orquestração', desc: 'Um orquestrador comanda. Fluxo explícito. Ex.: Temporal, Step Functions.', color: 'blue' },
      ],
    },
  },
], [
  ch('O que uma saga usa no lugar de uma transação distribuída?', ['Passos locais com ações de compensação', 'Um lock global', 'Two-phase commit obrigatório', 'Um único banco compartilhado'], 'Compensar em vez de rollback.'),
  ty('O pagamento foi cobrado e o estoque falhou. Qual a compensação do pagamento?', ['estorno', 'estornar', 'reembolso', 'reembolsar', 'refund', 'estornar pagamento'], 'Estornar (refund).'),
  ch('Qual estilo de saga tem um componente central que comanda os passos?', ['Orquestração', 'Coreografia', 'Sharding', 'CQRS'], 'O orquestrador.'),
]);

/* 11. Elasticsearch ------------------------------------------------ */
const elastic = lesson('busca · Elasticsearch', [
  {
    title: 'LIKE não escala',
    narration:
      'Buscar texto com LIKE porcentagem teclado porcentagem obriga o banco a ler tudo, não entende plural, erro de digitação ou relevância. Para busca de verdade, usamos um motor de busca como o Elasticsearch.',
    scene: {
      code: { title: 'SQL', lines: ["SELECT * FROM produtos WHERE nome LIKE '%teclado%';", '! Seq Scan: 5.000.000 linhas', '! "teclados", "tecaldo" e relevância: não funciona'] },
    },
  },
  {
    title: 'Índice invertido',
    narration:
      'O segredo é o índice invertido. Em vez de documento para palavras, ele guarda palavra para documentos: a palavra teclado aponta para os documentos 3, 8 e 12. A busca vira uma consulta direta, com ranking por relevância.',
    scene: {
      nodes: [C('w1', 15, 20, 'teclado', { color: 'orange', on: true }), C('w2', 15, 50, 'mecânico', { color: 'orange' }), C('w3', 15, 80, 'mouse', { color: 'orange' }), C('d3', 75, 20, 'doc 3', { color: 'blue' }), C('d8', 75, 50, 'doc 8', { color: 'blue' }), C('d12', 75, 80, 'doc 12', { color: 'blue' })],
      links: [L('w1', 'd3', { color: 'orange' }), L('w1', 'd8', { color: 'orange' }), L('w1', 'd12', { color: 'orange' }), L('w2', 'd8'), L('w3', 'd12')],
      packets: [P('w1', 'd3', 0, 600), P('w1', 'd8', 0, 600), P('w1', 'd12', 0, 600)],
    },
  },
  {
    title: 'Na arquitetura',
    narration:
      'O Elasticsearch não é a fonte da verdade. O banco principal continua sendo o dono dos dados, e as mudanças são sincronizadas para o índice de busca, por eventos ou CDC. Ele é distribuído em shards e réplicas.',
    scene: {
      nodes: [N('api', 10, 50, 'API', { icon: 'server' }), DB('db', 42, 22, 'Postgres', { sub: 'fonte da verdade' }), N('cdc', 70, 22, 'CDC / eventos', { icon: 'refresh', color: 'purple' }), N('es', 70, 80, 'Elasticsearch', { icon: 'inbox', color: 'yellow', sub: 'busca' })],
      links: [L('api', 'db'), L('db', 'cdc', { dashed: true }), L('cdc', 'es', { dashed: true }), L('api', 'es')],
      packets: [P('api', 'db', 0, 600, { label: 'INSERT' }), P('db', 'cdc', 700, 1200, { color: 'purple' }), P('cdc', 'es', 1200, 1800, { color: 'yellow' }), P('api', 'es', 2000, 2600, { color: 'yellow', label: 'busca' })],
    },
  },
], [
  ty('Qual estrutura de dados torna a busca textual rápida? (índice …)', ['invertido', 'indice invertido', 'inverted index', 'índice invertido'], 'Índice invertido.'),
  ch('O Elasticsearch deve ser a fonte da verdade dos pedidos?', ['Não, ele é um índice sincronizado a partir do banco principal', 'Sim, sempre', 'Só para pagamentos', 'Só em NoSQL'], 'Busca é uma visão derivada.'),
  ch('Por que LIKE "%texto%" é ruim para busca?', ['Lê a tabela inteira e não entende relevância ou variações', 'Não existe em SQL', 'É rápido demais', 'Só funciona com números'], 'Full scan e sem ranking.'),
]);

export const sd14Lessons = [
  meta('alto-nivel', 'Design de alto nível', 'As grandes peças do sistema.', altoNivel),
  meta('anti-patterns', 'Design anti-patterns', 'Erros comuns de arquitetura.', antiPatterns),
  meta('multi-tier', 'Arquitetura Multi-Tier', 'Camadas: interface, aplicação e dados.', multiTier),
  meta('bff', 'BFF', 'Um backend sob medida para cada frontend.', bff),
  meta('service-mesh', 'Service Mesh', 'Camada de comunicação entre microserviços.', mesh),
  meta('concorrencia', 'Concorrência e Paralelismo', 'Várias tarefas ao mesmo tempo.', concorrencia),
  meta('event-driven', 'Event Driven', 'Serviços que reagem a eventos.', eventDriven),
  meta('event-sourcing', 'Event Sourcing', 'Guardar mudanças como eventos.', eventSourcing),
  meta('cqrs', 'CQRS', 'Modelos separados de leitura e escrita.', cqrs),
  meta('saga', 'SAGA', 'Transações entre serviços com compensação.', saga),
  meta('elasticsearch', 'Elasticsearch', 'Busca em grandes volumes de texto.', elastic),
];

export const sd14Challenge: Question[] = [
  ch('Checkout com pedido, pagamento e estoque em serviços separados. Como manter consistência?', ['Saga com compensações', 'Um JOIN entre os três bancos', 'Lock global em todos os bancos', 'Ignorar falhas'], 'Passos locais + compensação.'),
  ch('As telas de relatório estão matando o banco de escrita. Qual padrão separa os modelos?', ['CQRS', 'BFF', 'Sidecar', 'Multi-tier'], 'Modelo de leitura dedicado.'),
  ty('Como se chama o proxy por serviço em um service mesh?', ['sidecar'], 'Sidecar.'),
  ch('O app mobile precisa de respostas menores que a web. Padrão indicado?', ['BFF', 'Event sourcing', 'Saga', 'Sharding'], 'Um backend para cada front.'),
  ty('Eventos: Depositado 500, Sacado 120, Sacado 80. Saldo?', ['300'], '500 − 120 − 80 = 300.', { placeholder: 'número' }),
];
