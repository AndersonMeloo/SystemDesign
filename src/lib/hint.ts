import type { Question } from '../data/types';
import { splitSentences } from './speech';

const STOP = new Set(
  ('a o e é de da do das dos em no na nos nas um uma uns umas para pra por pelo pela pelos pelas com sem que qual quais ' +
    'como quando onde se ao aos à às ou mas mais menos muito muita já só também entre depois antes cada mesmo mesma ' +
    'isso isto essa esse este esta seu sua seus suas ele ela eles elas você vocês ser são está estão foi tem têm ' +
    'vai pode podem deve devem fica ficam faz fazer usar usa use quanto quantos quantas nome chama chamado ' +
    'abaixo resposta pergunta exemplo ex melhor principal típico típica normalmente geralmente sempre nunca não sim ' +
    'the of and to in is for').split(' '),
);

/** Dicas escritas à mão: contas e questões em que a aula não traz uma frase útil. */
const MANUAL: Record<string, string> = {
  // SD01
  'Qual método HTTP é usado para LER um recurso?': 'É o mesmo método que o navegador usa ao abrir uma página.',
  // SD02
  'Qual comando SQL lê dados de uma tabela?': 'É o comando de consulta mais usado em SQL.',
  'Qual letra do ACID garante o "tudo ou nada"? (letra ou nome)': 'É a primeira letra da sigla.',
  'Uma rede social quer sugerir "amigos de amigos". Qual tipo encaixa melhor?': 'Pense em pessoas como pontos e amizades como ligações entre eles.',
  'Com 4 shards e sharding por hash(user_id) % 4, para qual shard vai o user_id 14?': 'Calcule o resto da divisão de 14 por 4.',
  'Qual cenário combina melhor com AP?': 'AP aceita mostrar um dado desatualizado por um tempo; procure o caso em que isso não causa prejuízo.',
  'Complete: CREATE ____ idx_email ON usuarios (email);': 'É a estrutura que funciona como o índice de um livro.',
  'Como se chama o atraso entre a escrita no primário e a cópia na réplica? (em inglês)': 'Duas palavras: "replicação" + "atraso", em inglês.',
  'Qual o principal custo da federation?': 'Pense no que acontece com um JOIN quando as tabelas estão em bancos diferentes.',
  '8 shards, sharding por hash % 8, hash = 21. Qual shard?': 'Calcule o resto da divisão de 21 por 8.',
  'Qual comando cria um índice? (duas palavras)': 'O mesmo da aula de otimizações: CREATE ____.',
  // SD03
  'Qual comando Redis lê o valor de uma chave?': 'Em inglês, "pegar".',
  'Qual comando Redis grava uma chave?': 'Em inglês, "definir".',
  // SD04
  'Qual a sigla da fila que recebe as mensagens depois de esgotar as tentativas?': 'Dead Letter Queue: a fila das mensagens que "morreram".',
  // SD06
  'Status HTTP de rate limit estourado:': 'É o "Too Many Requests", da família 4xx.',
  // SD07
  'Em qual camada (número) fica o TCP?': 'Física/enlace embaixo, rede (IP) na 3… e o transporte logo acima.',
  'Qual estilo de API usa Protocol Buffers e HTTP/2, comum entre microserviços?': 'Foi criado pelo Google, e o "g" do nome vem daí.',
  'Qual método HTTP se usa para criar um recurso?': 'O método usado ao enviar um formulário de cadastro.',
  'Por que precisamos de cookies ou tokens?': 'Lembre: o HTTP não guarda memória entre uma requisição e outra.',
  'Qual status HTTP indica que o recurso foi criado?': 'Família 2xx, "Created".',
  // SD08
  'Status HTTP quando o usuário NÃO está autenticado:': '"Unauthorized": a identidade não foi comprovada. Família 4xx.',
  'Qual protocolo adiciona identidade (ID token) ao OAuth 2? (sigla)': 'Open… Connect, abreviado em 4 letras.',
  // SD09
  'Quantos endereços tem uma rede /24?': '2 elevado a (32 − 24).',
  'Quantos endereços tem uma rede /16?': '2 elevado a (32 − 16).',
  'Qual a ordem da resolução DNS recursiva?': 'Começa no topo da hierarquia: o "." no fim de todo domínio.',
  'Você vai migrar de servidor amanhã. O que fazer hoje com o TTL?': 'O TTL é por quanto tempo os caches guardam o IP antigo.',
  // SD11
  'As "pastas" de um bucket S3 são…': 'O namespace do S3 é plano: não existem diretórios de verdade.',
  'Logs de 2 anos atrás que quase ninguém lê devem ficar em…': 'Lembre do ciclo de vida: quente → frio → arquivo.',
  'Quantos "noves" de durabilidade o S3 anuncia?': '99,999999999%: conte os noves.',
  // SD12
  'Comando Redis que grava a chave com expiração de 60 s: SET chave valor __ 60': 'Duas letras, abreviação de "expire".',
  '20.000 req/s com hit ratio de 95%. Quantas req/s chegam ao banco?': 'Só os misses chegam ao banco: 5% de 20.000.',
  '500.000 chaves de 2 KB. Quantos GB, sem overhead?': '500.000 × 2 KB = 1.000.000 KB. Quantos GB é isso?',
  '5.000 req/s com hit ratio de 80%. Quantas req/s chegam ao banco?': 'Só os misses chegam ao banco: 20% de 5.000.',
  'Comando Redis para apagar uma chave:': 'Abreviação de "delete".',
  // SD13
  'Como se chama o servidor original de onde a CDN busca o conteúdo? (em inglês)': '"Origem", em inglês.',
  'Qual a forma mais rápida de garantir que usuários recebam um JS novo?': 'Nome novo = cache novo.',
  'Diretiva do Cache-Control que proíbe guardar a resposta em qualquer cache:': 'Duas palavras com hífen: "não guardar", em inglês.',
  // SD14
  'O que um HLD deve mostrar?': 'Alto nível = visão de caixas e setas, sem detalhe de código.',
  'Qual sigla em inglês designa o design de alto nível?': 'High Level Design: as iniciais.',
  'Como se chama a técnica de aumentar o intervalo entre retries? (backoff …)': 'O intervalo dobra a cada tentativa: 1 s, 2 s, 4 s…',
  'Quais são as três camadas clássicas?': 'Interface, regras de negócio e onde os dados ficam.',
  'O que significa a sigla BFF? (em inglês)': 'B = Backend, F = For, F = …',
  'Qual problema o BFF resolve?': 'Mobile e web querem respostas diferentes.',
  'Padrão em que um evento é entregue a vários assinantes (sigla em inglês, com barra)': '"Publish/subscribe", abreviado.',
  'Eventos: +200, −50, +30. Qual o saldo final?': 'Some os depósitos e subtraia os saques.',
  'Qual estrutura de dados torna a busca textual rápida? (índice …)': 'Em vez de documento → palavras, ele guarda palavra → documentos.',
  'Eventos: Depositado 500, Sacado 120, Sacado 80. Saldo?': 'Some os depósitos e subtraia os saques.',
  // SD15
  'Padrão que interrompe chamadas a um serviço que está falhando, para não piorar a situação (circuit …)': 'Como o disjuntor da sua casa, que "desarma".',
  // SD16
  'Qual sigla representa a meta interna de confiabilidade?': 'SLI mede, SLA é o contrato… e a meta fica no meio.',
  'λ = 50 req/s e W = 0,4 s. Quantas requisições em andamento (L)?': 'Multiplique λ por W.',
  'L = 30 e W = 0,5 s. Qual a vazão λ em req/s?': 'Isole λ na fórmula L = λ × W.',
  'λ = 200 req/s e W = 0,25 s. L = ?': 'Multiplique λ por W.',
  'O que é mais rápido?': 'Quanto mais perto da CPU, mais rápido.',
  '1.000.000 DAU × 20 requisições/dia ÷ 100.000 s (conta rápida). Quantas req/s?': 'Requisições por dia ÷ 100.000.',
  '2.000.000 fotos/dia de 500 KB. Quantos GB por dia?': '2.000.000 × 0,5 MB, e depois divida por 1.000 para ter GB.',
  '5.000.000 DAU × 4 req/dia ÷ 100.000 s. QPS médio?': 'Requisições por dia ÷ 100.000.',
};

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const words = (s: string) => plain(s).split(/[^a-z0-9]+/).filter(Boolean);

/** Palavras relevantes, reduzidas a um "radical" de 5 letras para casar plural/gênero. */
function keywords(text: string) {
  return new Set(words(text).filter((w) => w.length >= 3 && !STOP.has(w)).map((w) => w.slice(0, 5)));
}

const UNI = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CEN = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

/** Número por extenso (até 999), como a narração fala: 403 → "quatrocentos e três". */
function extenso(n: number): string {
  if (n < 20) return UNI[n];
  if (n < 100) return DEZ[Math.floor(n / 10)] + (n % 10 ? ` e ${UNI[n % 10]}` : '');
  if (n === 100) return 'cem';
  return CEN[Math.floor(n / 100)] + (n % 100 ? ` e ${extenso(n % 100)}` : '');
}

function sameWord(w: string, a: string) {
  const p = plain(w);
  return p === a || (a.length >= 3 && p.startsWith(a) && p.length - a.length <= 2);
}

/** Esconde a resposta na frase com ____ (dica no estilo "complete a lacuna"). */
function maskAnswer(sentence: string, answer: string) {
  const ans = words(answer).filter((w) => w.length >= 2 || /\d/.test(w));
  let out = sentence.replace(/[\p{L}\p{N}]+/gu, (w) => (ans.some((a) => sameWord(w, a)) ? '_'.repeat(Math.max(3, w.length)) : w));
  const n = Number(answer.trim());
  if (Number.isInteger(n) && n >= 0 && n < 1000) {
    const spoken = extenso(n).replace(/\s+/g, '\\s+');
    out = out.replace(new RegExp(`(?<![\\p{L}])${spoken}(?![\\p{L}])`, 'giu'), '___');
  }
  return out;
}

/**
 * Dica para uma questão: a dica escrita, se houver; senão uma dica manual;
 * senão a frase da aula que mais se relaciona com a pergunta (com a resposta mascarada nas digitadas).
 */
export function lessonHint(q: Question, narrations: string[]): string | undefined {
  if (q.hint) return undefined; // a dica escrita da questão já basta
  if (MANUAL[q.prompt]) return MANUAL[q.prompt];
  const qk = keywords(q.prompt);
  const answer = q.kind === 'choice' ? q.options[0] : q.accept[0];
  const ak = keywords(answer);
  let best: { s: string; score: number } | undefined;
  for (const n of narrations) {
    for (const s of splitSentences(n)) {
      const sk = keywords(s);
      let score = 0;
      qk.forEach((k) => { if (sk.has(k)) score += 2; });
      ak.forEach((k) => { if (sk.has(k)) score += 1; });
      if (s.length < 30) score -= 1;
      if (!best || score > best.score) best = { s, score };
    }
  }
  if (!best || best.score < 3) return undefined;
  return q.kind === 'type' ? maskAnswer(best.s, answer) : best.s;
}
