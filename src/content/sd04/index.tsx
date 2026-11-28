import type { Lesson, LessonMeta, Question, StageProps } from '../../data/types';
import { QueueSim, type SimConfig } from '../../viz/QueueSim';
import { DbQueueStage, DeliveryStage, RequestFlow } from '../../viz/scenes';
import { Callout } from '../../viz/kit';

/* ================================================================== */
/* 1. Message Queue                                                    */
/* ================================================================== */

const messageQueue: Lesson = {
  panelLabel: 'fila · visão geral',
  steps: [
    {
      title: 'O problema',
      narration:
        'Imagine um usuário enviando um vídeo. Se a API processar tudo dentro da requisição, ele fica vários segundos olhando para uma tela de carregamento. E se mil usuários fizerem isso ao mesmo tempo, os servidores travam.',
    },
    {
      title: 'A fila',
      narration:
        'A solução é tirar o trabalho pesado da requisição. A API só grava uma mensagem em uma fila e responde na hora: recebido! Quem processa o vídeo é outro serviço, no seu próprio ritmo.',
    },
    {
      title: 'As 3 peças',
      narration:
        'Esse padrão tem três peças. O produtor publica mensagens. A fila, também chamada de broker, guarda essas mensagens em ordem. E o consumidor lê cada mensagem e executa o trabalho.',
    },
    {
      title: 'Picos',
      narration:
        'A fila funciona como um amortecedor. Num pico de tráfego as mensagens se acumulam, mas nada se perde. O consumidor continua no ritmo que aguenta, e a fila esvazia quando o pico passa.',
    },
    {
      title: 'Desacoplar',
      narration:
        'Produtor e consumidor não se conhecem. Um pode cair, ser atualizado ou escalar sem afetar o outro. Isso é desacoplamento. Exemplos famosos de filas são RabbitMQ, Amazon SQS e Apache Kafka.',
    },
  ],
  Stage: ({ step }: StageProps) => {
    if (step === 0) return <RequestFlow mode="sync" />;
    if (step === 1) return <RequestFlow mode="async" />;
    const cfg: SimConfig =
      step === 2 ? { rate: 1.4, consumers: 1, procMs: 520 }
        : step === 3 ? { rate: 1.5, pattern: 'burst', consumers: 1, procMs: 480 }
          : { producers: 2, rate: 2.6, consumers: 2, procMs: 640 };
    return (
      <QueueSim cfg={cfg}>
        {step === 3 && <Callout tone="yellow">Picos de entrada acumulam mensagens; depois a fila drena.</Callout>}
        {step === 4 && <Callout tone="purple">RabbitMQ · Amazon SQS · Apache Kafka · Redis Streams</Callout>}
      </QueueSim>
    );
  },
  quiz: [
    {
      kind: 'choice',
      prompt: 'Qual é o principal ganho de colocar o processamento de vídeo em uma fila?',
      options: [
        'A API responde rápido e o trabalho pesado roda em segundo plano',
        'O vídeo fica menor',
        'Elimina a necessidade de servidores',
        'Garante que nenhum processamento falhe',
      ],
      explain: 'A requisição só enfileira a mensagem e responde; o worker processa depois, sem segurar o usuário.',
    },
    {
      kind: 'choice',
      prompt: 'Num pico, o consumidor é mais lento que o produtor. O que acontece com as mensagens?',
      options: [
        'Elas se acumulam na fila e são processadas depois',
        'São descartadas imediatamente',
        'O produtor trava até o consumidor terminar',
        'Viram erro 500 para o usuário',
      ],
      explain: 'A fila absorve o pico (buffer). O lag cresce e depois drena quando a entrada diminui.',
    },
    {
      kind: 'type',
      prompt: 'Como se chama o serviço que PUBLICA mensagens na fila? (pode ser em inglês ou português)',
      accept: ['producer', 'produtor', 'publisher', 'publicador'],
      placeholder: 'digite o nome…',
      hint: 'É o oposto do consumidor.',
      explain: 'Produtor (producer/publisher) publica; consumidor (consumer) lê e processa.',
    },
  ],
};

/* ================================================================== */
/* 2. Filas e DBs                                                      */
/* ================================================================== */

const filasEDbs: Lesson = {
  panelLabel: 'banco · tabela jobs',
  steps: [
    {
      title: 'Tabela fila',
      narration:
        'Uma ideia comum é usar uma tabela do banco como fila. Os jobs entram com status pendente, e os workers ficam consultando a tabela de tempos em tempos. Isso se chama polling, e a maioria dessas consultas volta vazia, gastando o banco à toa.',
    },
    {
      title: 'Corrida',
      narration:
        'Com vários workers o problema piora. Dois workers podem ler o mesmo job pendente no mesmo instante e processá-lo em dobro. Para evitar, é preciso travar a linha, o que gera disputa por locks.',
    },
    {
      title: 'SKIP LOCKED',
      narration:
        'No PostgreSQL e no MySQL, a cláusula FOR UPDATE SKIP LOCKED faz cada worker pular as linhas já travadas por outro. Funciona bem em escala pequena, mas o banco continua pagando por cada consulta, índice e atualização de status.',
    },
    {
      title: 'Broker',
      narration:
        'Um broker de mensagens é feito para isso. Ele entrega as mensagens por push ou long polling, sabe quem está processando cada uma, recebe a confirmação, o famoso ack, e reentrega se o consumidor morrer. O banco fica livre para guardar dados.',
    },
    {
      title: 'Outbox',
      narration:
        'Mas o banco ainda tem um papel. Quando o evento precisa ser gravado junto com o dado, usamos o padrão outbox: o pedido e o evento entram na mesma transação, e um relay publica o evento na fila depois. Assim nunca existe pedido sem evento.',
    },
  ],
  Stage: DbQueueStage,
  quiz: [
    {
      kind: 'choice',
      prompt: 'Por que o polling em uma tabela de jobs sobrecarrega o banco?',
      options: [
        'Os workers fazem consultas repetidas, muitas vezes sem encontrar nada',
        'Porque tabelas não suportam INSERT',
        'Porque o banco apaga os jobs sozinho',
        'Porque SQL não tem cláusula WHERE',
      ],
      explain: 'Cada worker consulta o tempo todo, mesmo sem trabalho. É custo de CPU, I/O e locks sem retorno.',
    },
    {
      kind: 'type',
      terminal: true,
      prompt: "Complete o comando para cada worker pular as linhas travadas por outros:\nSELECT * FROM jobs WHERE status = 'pending' LIMIT 1 FOR UPDATE ____ ____;",
      accept: ['skip locked', 'skip locked;'],
      placeholder: '_____ ______',
      hint: 'Duas palavras: "pular" e "travadas", em inglês.',
      explain: 'FOR UPDATE SKIP LOCKED trava a linha escolhida e ignora as que outra transação já travou.',
    },
    {
      kind: 'choice',
      prompt: 'Como o broker sabe que uma mensagem foi processada com sucesso?',
      options: [
        'Pelo ack (confirmação) enviado pelo consumidor',
        'Pelo tamanho da fila',
        'Pelo log do produtor',
        'Ele nunca sabe',
      ],
      explain: 'Sem ack, a mensagem volta a ficar disponível e pode ser reentregue.',
    },
    {
      kind: 'choice',
      prompt: 'Você precisa salvar um pedido E publicar o evento "pedido.criado" sem risco de um existir sem o outro. Qual padrão usar?',
      options: ['Transactional outbox', 'Polling a cada 1 segundo', 'Dead Letter Queue', 'Hot partition'],
      explain: 'A outbox grava dado e evento na mesma transação; um relay publica depois.',
    },
  ],
};

/* ================================================================== */
/* 3. Tipos de Entregas                                                */
/* ================================================================== */

const entregas: Lesson = {
  panelLabel: 'entrega · ack',
  steps: [
    {
      title: 'O ack',
      narration:
        'Quando um consumidor recebe uma mensagem, ele precisa avisar o broker que terminou. Esse aviso é o ack. O momento em que o ack acontece define a garantia de entrega: at-most-once, at-least-once ou exactly-once.',
    },
    {
      title: 'At-most-once',
      narration:
        'No at-most-once, o consumidor confirma assim que recebe, antes de processar. Se ele cair no meio do trabalho, a mensagem já saiu da fila e se perde. É rápido, mas aceita perdas. Serve para métricas ou logs pouco críticos.',
    },
    {
      title: 'At-least-once',
      narration:
        'No at-least-once, o ack só vem depois do processamento. Se o consumidor cair antes de confirmar, o broker reentrega a mensagem. Nada se perde, mas a mesma mensagem pode ser processada duas vezes. É o padrão da maioria das filas.',
    },
    {
      title: 'Idempotência',
      narration:
        'Exactly-once de verdade é caro e raro. Na prática, combinamos at-least-once com consumidores idempotentes. Cada mensagem tem um id único, e o consumidor guarda os ids já processados. Se a duplicata chegar, ele simplesmente ignora.',
    },
  ],
  Stage: DeliveryStage,
  quiz: [
    {
      kind: 'choice',
      prompt: 'No at-most-once, quando o consumidor envia o ack?',
      options: ['Logo que recebe, antes de processar', 'Depois de processar', 'Nunca', 'Só quando dá erro'],
      explain: 'Ack antes de processar: se cair depois, a mensagem se perde.',
    },
    {
      kind: 'choice',
      prompt: 'Um sistema de pagamentos não pode perder nem cobrar duas vezes. Qual combinação usar?',
      options: [
        'At-least-once + consumidor idempotente',
        'At-most-once',
        'At-least-once sem nenhum controle',
        'Ack antes de processar',
      ],
      explain: 'At-least-once garante que não perde; a idempotência garante que a duplicata não cobra de novo.',
    },
    {
      kind: 'type',
      prompt: 'Qual propriedade permite processar a mesma mensagem duas vezes sem efeito duplicado?',
      accept: ['idempotencia', 'idempotente', 'idempotency', 'idempotent', 'idempotencia do consumidor'],
      placeholder: 'uma palavra…',
      hint: 'Começa com "idem".',
      explain: 'Idempotência: aplicar a mesma operação N vezes tem o mesmo efeito de aplicar uma vez.',
    },
  ],
};

/* ================================================================== */
/* 4. Particionamento                                                  */
/* ================================================================== */

const particionamento: Lesson = {
  panelLabel: 'fila · partições',
  steps: [
    {
      title: 'Fila única',
      narration:
        'Uma fila única tem um limite: as mensagens saem em ordem, uma de cada vez, e para manter essa ordem só um consumidor pode ler. Quando a entrada passa da capacidade dele, o lag cresce.',
    },
    {
      title: 'Partições',
      narration:
        'Particionar é dividir a fila em várias filas menores, chamadas partições. Cada partição pode ser lida por um consumidor diferente, em paralelo. Três partições, três vezes mais vazão.',
    },
    {
      title: 'Chave',
      narration:
        'Mas como decidir a partição de cada mensagem? Normalmente usamos uma chave, como o id do usuário. A conta é o hash da chave, módulo o número de partições. Mesma chave, mesma partição, sempre.',
    },
    {
      title: 'Ordem',
      narration:
        'Isso traz uma regra importante: a ordem só é garantida dentro de uma partição. Os eventos do mesmo usuário ficam em ordem entre si, mas não existe ordem global entre partições.',
    },
    {
      title: 'Hot partition',
      narration:
        'Cuidado com chaves quentes. Se um único cliente gera a maior parte do tráfego, a partição dele fica sobrecarregada enquanto as outras ficam quase vazias. É a famosa hot partition.',
    },
  ],
  Stage: ({ step }: StageProps) => {
    const cfg: SimConfig =
      step === 0 ? { rate: 2.4, consumers: 1, procMs: 520, mode: 'group' }
        : step === 1 ? { rate: 3.2, partitions: 3, consumers: 3, procMs: 520, mode: 'group' }
          : step <= 3 ? { rate: 3.2, partitions: 3, consumers: 3, procMs: 520, mode: 'group', keyed: true, keyCount: 6 }
            : { rate: 3.4, partitions: 3, consumers: 3, procMs: 520, mode: 'group', keyed: true, keyCount: 6, hotKey: 'A', hotShare: 0.65 };
    return (
      <QueueSim cfg={cfg} key={step >= 4 ? 'hot' : 'base'}>
        {step === 2 && <Callout tone="purple">partição = hash(chave) % 3 · A,D → P0 · B,E → P1 · C,F → P2</Callout>}
        {step === 3 && <Callout tone="blue">Ordem garantida por partição: todos os "A" saem em ordem, mas A e B não têm ordem entre si.</Callout>}
        {step === 4 && <Callout tone="red">A chave "A" concentra 65% do tráfego: P0 enche enquanto P1 e P2 ficam folgadas.</Callout>}
      </QueueSim>
    );
  },
  quiz: [
    {
      kind: 'type',
      prompt: 'Com 4 partições e hash(chave) = 10, em qual partição cai a mensagem? (hash % 4)',
      accept: ['2', 'p2', 'particao 2'],
      placeholder: 'número da partição',
      hint: '10 dividido por 4 dá 2 e sobra…',
      explain: '10 % 4 = 2 → partição P2.',
    },
    {
      kind: 'choice',
      prompt: 'Onde a ordem das mensagens é garantida?',
      options: ['Dentro de cada partição', 'Entre todas as partições', 'Em nenhum lugar', 'Somente no produtor'],
      explain: 'Cada partição é um log ordenado; entre partições não há ordem global.',
    },
    {
      kind: 'choice',
      prompt: 'O que causa uma hot partition?',
      options: ['Uma chave concentrando grande parte do tráfego', 'Ter partições demais', 'Consumidores rápidos', 'Mensagens pequenas'],
      explain: 'Toda mensagem da chave quente vai para a mesma partição, que vira gargalo.',
    },
  ],
};

/* ================================================================== */
/* 5. Consumidores                                                     */
/* ================================================================== */

const consumidores: Lesson = {
  panelLabel: 'fila · consumidores',
  steps: [
    {
      title: 'Consumidor',
      narration:
        'O consumidor é o serviço que faz o trabalho de fato: enviar o e-mail, gerar o PDF, cobrar o cartão. Ele pega uma mensagem do broker, processa e confirma com ack.',
    },
    {
      title: 'Competing',
      narration:
        'Para ganhar vazão, colocamos vários consumidores na mesma fila. Eles competem pelas mensagens, e cada mensagem vai para apenas um deles. Esse padrão se chama competing consumers.',
    },
    {
      title: 'Visibility timeout',
      narration:
        'Enquanto um consumidor processa, a mensagem fica invisível para os outros. Se ele falhar ou não confirmar dentro do tempo limite, o visibility timeout, ela volta para a fila e é tentada de novo. Repare no número de tentativas em cada mensagem.',
    },
    {
      title: 'Consumer group',
      narration:
        'No Kafka, os consumidores formam um consumer group. Cada partição é atribuída a exatamente um consumidor do grupo. É assim que a ordem dentro da partição é preservada.',
    },
    {
      title: 'Ociosos',
      narration:
        'Por isso, consumidores além do número de partições ficam ociosos. Com três partições e cinco consumidores, dois ficam parados, esperando uma partição livre.',
    },
  ],
  Stage: ({ step }: StageProps) => {
    const cfg: SimConfig =
      step === 0 ? { rate: 1.3, consumers: 1, procMs: 600 }
        : step === 1 ? { rate: 4, consumers: 3, procMs: 620 }
          : step === 2 ? { rate: 3.6, consumers: 3, procMs: 620, failRate: 0.22 }
            : step === 3 ? { rate: 3.6, partitions: 3, consumers: 3, procMs: 620, mode: 'group' }
              : { rate: 3.6, partitions: 3, consumers: 5, procMs: 620, mode: 'group' };
    return (
      <QueueSim cfg={cfg} key={step >= 3 ? 'group' : 'comp'}>
        {step === 1 && <Callout tone="purple">Competing consumers: cada mensagem vai para um único consumidor.</Callout>}
        {step === 2 && <Callout tone="yellow">Mensagens com número sobrescrito voltaram para a fila após falha/timeout.</Callout>}
        {step === 4 && <Callout tone="red">3 partições, 5 consumidores → C4 e C5 ficam ociosos.</Callout>}
      </QueueSim>
    );
  },
  quiz: [
    {
      kind: 'type',
      prompt: 'Consumer group com 3 partições e 5 consumidores: quantos consumidores ficam ociosos?',
      accept: ['2', 'dois'],
      placeholder: 'número',
      hint: 'Cada partição tem só um dono no grupo.',
      explain: '5 − 3 = 2 consumidores sem partição.',
    },
    {
      kind: 'choice',
      prompt: 'No padrão competing consumers, cada mensagem é entregue a…',
      options: ['Apenas um consumidor', 'Todos os consumidores', 'Dois consumidores, para redundância', 'De volta ao produtor'],
      explain: 'Os consumidores dividem o trabalho; entregar para todos seria pub/sub (fan-out).',
    },
    {
      kind: 'choice',
      prompt: 'O que acontece se o consumidor não confirmar a mensagem dentro do visibility timeout?',
      options: ['Ela volta a ficar visível e pode ser reentregue', 'Ela é apagada', 'O broker desliga', 'O produtor reenvia automaticamente'],
      explain: 'Sem ack no prazo, o broker assume falha e libera a mensagem de novo.',
    },
  ],
};

/* ================================================================== */
/* 6. Escalando Filas                                                  */
/* ================================================================== */

const escalando: Lesson = {
  panelLabel: 'fila · produção',
  steps: [
    {
      title: 'Equilíbrio',
      narration:
        'Uma fila saudável é aquela em que a taxa de saída acompanha a de entrada. Aqui entram cerca de três mensagens e meia por segundo, e dois consumidores, de duas por segundo cada, dão conta.',
    },
    {
      title: 'Lag',
      narration:
        'Agora o tráfego dobrou. Os consumidores não acompanham e a fila cresce sem parar. Essa diferença acumulada é o lag, e junto com ele cresce a latência de ponta a ponta. Olhe o p99 subindo.',
    },
    {
      title: 'Escalar',
      narration:
        'A solução mais direta é escalar horizontalmente: adicionar consumidores. Com capacidade de saída maior que a entrada, o lag começa a cair até zerar.',
    },
    {
      title: 'A conta',
      narration:
        'Para dimensionar, divida a taxa de entrada pela vazão de cada consumidor. Oito mensagens por segundo, divididas por duas por consumidor, dão quatro consumidores. Sempre some uma folga para picos.',
    },
    {
      title: 'Autoscaling',
      narration:
        'Em produção isso é automático. O autoscaling observa a profundidade da fila, ou o lag, e sobe ou desce consumidores. É o que fazem o KEDA no Kubernetes ou os alarmes do SQS com auto scaling.',
    },
  ],
  Stage: ({ step }: StageProps) => {
    const cfg: SimConfig =
      step === 0 ? { rate: 3.5, consumers: 2, procMs: 500 }
        : step === 1 ? { rate: 8, consumers: 2, procMs: 500 }
          : step <= 3 ? { rate: 8, consumers: 5, procMs: 500 }
            : { rate: 4, pattern: 'burst', consumers: 2, procMs: 500, autoscale: { min: 2, max: 8, target: 3 } };
    return (
      <QueueSim cfg={cfg} key={step === 4 ? 'auto' : 'base'}>
        {step === 3 && <Callout tone="purple">consumidores = entrada ÷ vazão por consumidor = 8 ÷ 2 = 4 (+ folga → 5)</Callout>}
        {step === 4 && <Callout tone="blue">Picos chegam a cada 12 s; o autoscaler sobe e desce consumidores conforme o lag.</Callout>}
      </QueueSim>
    );
  },
  quiz: [
    {
      kind: 'type',
      prompt: 'Entrada de 1200 msg/s e cada consumidor processa 150 msg/s. Quantos consumidores, no mínimo?',
      accept: ['8', 'oito'],
      placeholder: 'número',
      hint: 'entrada ÷ vazão por consumidor',
      explain: '1200 ÷ 150 = 8 consumidores (em produção, some folga).',
    },
    {
      kind: 'choice',
      prompt: 'Qual métrica é a melhor para o autoscaling de consumidores?',
      options: ['Profundidade da fila / lag', 'Número de produtores', 'Tamanho do disco do produtor', 'Horário do dia'],
      explain: 'O lag mostra diretamente se a saída acompanha a entrada.',
    },
    {
      kind: 'choice',
      prompt: 'Se a taxa de entrada fica maior que a de saída por muito tempo, o que acontece?',
      options: ['O lag cresce e a latência aumenta', 'A fila esvazia', 'Os produtores ficam mais rápidos', 'Nada muda'],
      explain: 'Cada mensagem espera mais tempo na fila: lag e latência sobem juntos.',
    },
  ],
};

/* ================================================================== */
/* 7. Limites de Escala de Filas                                       */
/* ================================================================== */

const limites: Lesson = {
  panelLabel: 'fila · produção · 1 milhão',
  steps: [
    {
      title: 'O reflexo',
      narration:
        'Nossa fila tem quatro partições e quatro consumidores. O tráfego cresceu e o lag começou a subir. O reflexo natural é: vamos adicionar mais consumidores.',
    },
    {
      title: 'Teto',
      narration:
        'Só que, num consumer group, cada partição é lida por um único consumidor. Com quatro partições, os quatro consumidores extras ficam ociosos e o lag continua subindo. O paralelismo máximo é o número de partições.',
    },
    {
      title: 'Banco',
      narration:
        'Então aumentamos para oito partições. Agora todos trabalham, e o gargalo pula para o banco de dados. Cada consumidor grava no banco, que chegou a cem por cento de CPU. Mais consumidores agora só aumentam a disputa.',
    },
    {
      title: 'Chave quente',
      narration:
        'Outro limite é a chave quente. Se mais da metade do tráfego tem a mesma chave, ela cai sempre na mesma partição, e só um consumidor pode atendê-la. Nenhuma quantidade de máquinas resolve isso sem mudar a chave.',
    },
    {
      title: 'Backpressure',
      narration:
        'A fila também tem limites físicos: memória, disco, retenção e vazão por partição. Quando tudo satura, é preciso aplicar backpressure: limitar a taxa dos produtores, rejeitar com erro quatro dois nove, ou degradar funcionalidades.',
    },
    {
      title: 'Resumo',
      narration:
        'Resumindo: o throughput real é o menor valor entre a taxa de entrada, o número de partições vezes a vazão de cada consumidor, e a capacidade do que vem depois, como o banco. Escalar uma fila é sempre encontrar o próximo gargalo.',
    },
  ],
  Stage: ({ step }: StageProps) => {
    const base = { procMs: 800, mode: 'group' as const };
    const cfg: SimConfig =
      step === 0 ? { ...base, rate: 6, partitions: 4, consumers: 4 }
        : step === 1 ? { ...base, rate: 6, partitions: 4, consumers: 8 }
          : step === 2 ? { ...base, rate: 6, partitions: 8, consumers: 8, db: { capacity: 4 } }
            : step === 3 ? { ...base, rate: 4.2, partitions: 4, consumers: 4, keyed: true, keyCount: 4, hotKey: 'A', hotShare: 0.6 }
              : step === 4 ? { ...base, rate: 9, partitions: 4, consumers: 4, maxDepth: 24 }
                : { ...base, rate: 4.4, partitions: 4, consumers: 4, db: { capacity: 6 } };
    const scene = step <= 2 ? 'a' : `s${step}`;
    return (
      <QueueSim cfg={cfg} key={scene}>
        {step === 1 && <Callout tone="red">8 consumidores, 4 partições: C5–C8 ociosos. O lag não cai.</Callout>}
        {step === 2 && <Callout tone="red">O gargalo mudou de lugar: a CPU do banco está no limite e o p99 dispara.</Callout>}
        {step === 3 && <Callout tone="red">60% do tráfego tem a chave "A" → tudo em P0. Solução: rever a chave (ex.: salting).</Callout>}
        {step === 4 && <Callout tone="yellow">Fila cheia (24): novas mensagens recebem 429 e o produtor precisa desacelerar.</Callout>}
        {step === 5 && <Callout tone="purple">throughput = min(entrada, partições × vazão do consumidor, capacidade do banco)</Callout>}
      </QueueSim>
    );
  },
  quiz: [
    {
      kind: 'choice',
      prompt: 'Uma fila tem 6 partições e um consumer group com 10 consumidores. Quantos processam ao mesmo tempo?',
      options: ['6', '10', '16', '4'],
      explain: 'Uma partição por consumidor no grupo: no máximo 6 ativos; 4 ficam ociosos.',
    },
    {
      kind: 'type',
      prompt: '6 partições, cada consumidor faz 100 msg/s, e o banco aguenta 450 escritas/s. Qual o throughput máximo real (msg/s)?',
      accept: ['450', '450 msg/s', '450msg/s', '450/s'],
      placeholder: 'msg/s',
      hint: 'min(6 × 100, 450)',
      explain: 'min(600, 450) = 450. O gargalo é o banco, não a fila.',
    },
    {
      kind: 'choice',
      prompt: 'Mais da metade do tráfego usa a mesma chave de partição. Qual a melhor ação?',
      options: [
        'Rever a chave (ex.: salting/sufixo) para distribuir a carga',
        'Adicionar mais consumidores',
        'Aumentar o disco do broker',
        'Diminuir a retenção',
      ],
      explain: 'A chave quente prende tudo em uma partição; só redistribuir a chave resolve.',
    },
    {
      kind: 'type',
      prompt: 'Qual código HTTP sinaliza ao produtor "muitas requisições, diminua o ritmo"?',
      accept: ['429', '429 too many requests'],
      placeholder: 'código',
      hint: 'Too Many Requests',
      explain: '429 Too Many Requests é a forma padrão de aplicar backpressure via HTTP.',
    },
  ],
};

/* ================================================================== */
/* 8. Dead Letter Queue                                                */
/* ================================================================== */

const dlq: Lesson = {
  panelLabel: 'fila · falhas',
  steps: [
    {
      title: 'Poison message',
      narration:
        'Às vezes uma mensagem nunca vai dar certo: um JSON inválido, um id que não existe. Ela falha, volta para a fila, falha de novo… Essa é a poison message. Repare como as mensagens vermelhas prendem os consumidores e a fila inteira para de andar.',
    },
    {
      title: 'Retries',
      narration:
        'Nem toda falha é permanente. Um timeout ou uma instabilidade passageira costuma se resolver na segunda ou terceira tentativa. Por isso fazemos retries, com um intervalo crescente entre eles: o backoff exponencial.',
    },
    {
      title: 'DLQ',
      narration:
        'Mas as tentativas precisam de um limite. Depois do número máximo, o maxReceiveCount, a mensagem é movida para uma fila separada: a Dead Letter Queue. A fila principal segue fluindo e nada se perde.',
    },
    {
      title: 'Alarme e redrive',
      narration:
        'A DLQ precisa ser monitorada: crie um alarme quando ela tiver mensagens. Depois de corrigir o bug, você faz o redrive, devolvendo as mensagens para a fila principal para serem reprocessadas.',
    },
  ],
  Stage: ({ step }: StageProps) => {
    const base = { rate: 2.2, consumers: 2, procMs: 600 };
    const cfg: SimConfig =
      step === 0 ? { ...base, poisonEvery: 5 }
        : step === 1 ? { ...base, failRate: 0.25 }
          : step === 2 ? { ...base, poisonEvery: 5, dlq: true, maxAttempts: 3 }
            : { ...base, poisonEvery: 5, dlq: true, maxAttempts: 3, alarm: true };
    return (
      <QueueSim cfg={cfg} key={step}>
        {step === 0 && <Callout tone="red">"!" = poison message. Ela volta para a frente da fila para sempre.</Callout>}
        {step === 1 && <Callout tone="yellow">tentativa 1 → espera 1 s → tentativa 2 → espera 2 s → tentativa 3 → espera 4 s…</Callout>}
        {step === 2 && <Callout tone="purple">maxReceiveCount = 3: na 3ª falha a mensagem vai para a DLQ.</Callout>}
        {step === 3 && <Callout tone="blue">Corrigiu o bug? Redrive: DLQ → fila principal.</Callout>}
      </QueueSim>
    );
  },
  quiz: [
    {
      kind: 'type',
      prompt: 'Com maxReceiveCount = 3, depois de quantas tentativas com falha a mensagem vai para a DLQ?',
      accept: ['3', 'tres'],
      placeholder: 'número',
      explain: 'Na 3ª falha ela é movida para a DLQ.',
    },
    {
      kind: 'choice',
      prompt: 'O que é uma poison message?',
      options: [
        'Uma mensagem que sempre falha ao ser processada',
        'Uma mensagem criptografada',
        'Uma mensagem duplicada',
        'Uma mensagem grande que sempre funciona',
      ],
      explain: 'Ela nunca terá sucesso, por isso precisa sair do caminho (DLQ).',
    },
    {
      kind: 'choice',
      prompt: 'Depois de corrigir o bug, como reprocessar as mensagens da DLQ?',
      options: ['Fazendo redrive para a fila principal', 'Apagando a DLQ', 'Reiniciando o broker', 'Aumentando o visibility timeout'],
      explain: 'Redrive devolve as mensagens à fila de origem.',
    },
  ],
};

/* ================================================================== */

export const sd04Lessons: LessonMeta[] = [
  { id: 'message-queue', title: 'Message Queue', desc: 'Fila que guarda mensagens para serem processadas depois.', lesson: messageQueue },
  { id: 'filas-e-dbs', title: 'Filas e DBs', desc: 'Por que uma fila é diferente de usar o banco como fila.', lesson: filasEDbs },
  { id: 'tipos-de-entrega', title: 'Tipos de Entregas de Mensagens', desc: 'At-most-once, at-least-once e exactly-once.', lesson: entregas },
  { id: 'particionamento', title: 'Particionamento de Filas', desc: 'Dividir a fila para processar em paralelo.', lesson: particionamento },
  { id: 'consumidores', title: 'Consumidores', desc: 'Os serviços que leem as mensagens e executam o trabalho.', lesson: consumidores },
  { id: 'escalando-filas', title: 'Escalando Filas', desc: 'Como dar conta de mais mensagens adicionando capacidade.', lesson: escalando },
  { id: 'limites-de-escala', title: 'Limites de Escala de Filas', desc: 'Até onde uma fila cresce antes de virar gargalo.', lesson: limites },
  { id: 'dead-letter-queue', title: 'Dead Letter Queue', desc: 'Fila separada para mensagens que falharam, para analisar sem perdê-las.', lesson: dlq },
];

export const sd04Challenge: Question[] = [
  {
    kind: 'choice',
    prompt: 'Seu serviço de e-mail às vezes envia a mesma mensagem duas vezes. Qual a causa mais provável?',
    options: [
      'Entrega at-least-once com consumidor não idempotente',
      'Entrega at-most-once',
      'Partições demais',
      'Existe uma DLQ configurada',
    ],
    explain: 'Reentregas são normais no at-least-once; sem idempotência viram duplicatas.',
  },
  {
    kind: 'type',
    prompt: 'Entrada de 900 msg/s e cada consumidor faz 120 msg/s. Mínimo de consumidores? (arredonde para cima)',
    accept: ['8', 'oito'],
    placeholder: 'número',
    hint: '900 ÷ 120 = 7,5',
    explain: '900 ÷ 120 = 7,5 → 8 consumidores.',
  },
  {
    kind: 'choice',
    prompt: 'Lag subindo, 12 partições, 12 consumidores e CPU do banco em 100%. O que fazer primeiro?',
    options: [
      'Atacar o gargalo do banco (batch, índices, cache, réplicas)',
      'Adicionar mais consumidores',
      'Adicionar mais partições',
      'Aumentar a retenção da fila',
    ],
    explain: 'O gargalo está depois da fila; mais consumidores só aumentam a disputa no banco.',
  },
  {
    kind: 'type',
    prompt: 'hash(user_id) = 27 e a fila tem 5 partições. Em qual partição a mensagem cai?',
    accept: ['2', 'p2'],
    placeholder: 'número',
    hint: '27 % 5',
    explain: '27 % 5 = 2 → P2.',
  },
  {
    kind: 'choice',
    prompt: 'Por que preferir um broker a uma tabela com polling em alto volume?',
    options: [
      'Entrega por push/long polling, ack e reentrega sem sobrecarregar o banco',
      'Porque brokers não perdem energia',
      'Porque tabelas não guardam texto',
      'Porque o broker dispensa consumidores',
    ],
    explain: 'O broker foi feito para distribuir trabalho; o banco paga caro por cada polling.',
  },
  {
    kind: 'type',
    terminal: true,
    prompt: 'Qual a sigla da fila que recebe as mensagens depois de esgotar as tentativas?',
    accept: ['dlq', 'dead letter queue', 'dead-letter queue'],
    placeholder: 'sigla',
    explain: 'DLQ: Dead Letter Queue.',
  },
];
