import type { Question } from '../data/types';
import { C, DB, L, N, P, U, ch, lesson, meta, ty } from './kit';

const p1 = lesson('storage · blob', [
  {
    title: 'O que é',
    narration:
      'Blob significa Binary Large Object: fotos, vídeos, PDFs, backups. Guardar esses arquivos dentro do banco relacional deixa ele pesado, lento e caro. O lugar certo é um blob store, como o Amazon S3.',
    scene: {
      nodes: [DB('db', 25, 50, 'banco', { hot: true, fill: 0.95, sub: 'vídeos de 2 GB?!' }), N('s3', 75, 50, 'Blob store', { icon: 'inbox', color: 'cyan', on: true, sub: 'S3 · GCS · Azure Blob' })],
      links: [L('db', 's3', { dashed: true, label: 'mova os arquivos' })],
      packets: [P('db', 's3', 0, 1000, { color: 'cyan', label: 'video.mp4' })],
      h: 200,
    },
  },
  {
    title: 'Divisão',
    narration:
      'A divisão de responsabilidades é simples: o blob store guarda o arquivo, e o banco guarda só os metadados, como dono, tamanho, tipo e a chave ou URL do arquivo.',
    scene: {
      nodes: [N('api', 15, 50, 'API', { icon: 'server' }), DB('db', 55, 18, 'banco', { sub: 'id, dono, chave, tamanho' }), N('s3', 55, 82, 'Blob store', { icon: 'inbox', color: 'cyan', sub: 'bytes do arquivo' })],
      links: [L('api', 'db'), L('api', 's3')],
      packets: [P('api', 's3', 0, 800, { color: 'cyan', label: '2 GB' }), P('api', 'db', 900, 1500, { color: 'blue', label: 'metadados' })],
    },
  },
  {
    title: 'Upload direto',
    narration:
      'Para não sobrecarregar sua API com arquivos gigantes, use URLs pré-assinadas. A API gera uma URL temporária com permissão de escrita, e o navegador envia o arquivo direto para o blob store.',
    scene: {
      loop: 3600,
      nodes: [U('u', 8, 50, 'navegador'), N('api', 45, 18, 'API', { icon: 'server' }), N('s3', 85, 50, 'Blob store', { icon: 'inbox', color: 'cyan' })],
      links: [L('u', 'api'), L('api', 'u', { dim: true }), L('u', 's3', { color: 'cyan' })],
      packets: [P('u', 'api', 0, 600, { label: 'quero enviar' }), P('api', 'u', 700, 1300, { color: 'green', label: 'URL pré-assinada' }), P('u', 's3', 1500, 2800, { color: 'cyan', label: 'PUT 2 GB' })],
    },
  },
], [
  ch('Onde guardar os vídeos enviados pelos usuários?', ['Em um blob store, com metadados no banco', 'Em colunas BLOB do banco relacional', 'No disco local de cada servidor', 'Em cache Redis'], 'Arquivo no blob store, metadado no banco.'),
  ty('Como se chama a URL temporária que permite ao cliente enviar direto ao S3? (URL pré-…)', ['pre-assinada', 'pre assinada', 'presigned', 'presigned url', 'pré-assinada'], 'Presigned URL.'),
  ch('O que o banco guarda nessa arquitetura?', ['Metadados: dono, tamanho, chave do arquivo', 'Os bytes do arquivo', 'Nada', 'Somente miniaturas'], 'O banco aponta para o blob.'),
]);

const p2 = lesson('storage · organização', [
  {
    title: 'Buckets e chaves',
    narration:
      'Um blob store não tem pastas de verdade. Ele tem buckets e chaves. A chave usuarios barra 42 barra avatar ponto png parece um caminho, mas é só um nome. Por trás, a chave é usada para distribuir os objetos entre milhares de servidores.',
    scene: {
      code: { title: 'chaves', lines: ['bucket: midia-loja', 'usuarios/42/avatar.png', 'produtos/981/foto-1.jpg', 'videos/2026/11/27/aula-07.mp4', '# a "pasta" é só um prefixo da chave'] },
    },
  },
  {
    title: 'Multipart',
    narration:
      'Arquivos grandes são enviados em partes, o multipart upload. O arquivo é cortado em pedaços de, por exemplo, 100 megabytes, enviados em paralelo. Se um falhar, só ele é reenviado.',
    scene: {
      nodes: [U('u', 8, 50, 'cliente'), C('c1', 40, 15, 'parte 1', { color: 'cyan' }), C('c2', 40, 38, 'parte 2', { color: 'cyan' }), C('c3', 40, 62, 'parte 3', { danger: true, sub: ' retry' }), C('c4', 40, 85, 'parte 4', { color: 'cyan' }), N('s3', 85, 50, 'Blob store', { icon: 'inbox', color: 'cyan', sub: 'junta as partes' })],
      links: [L('u', 'c1'), L('u', 'c2'), L('u', 'c3'), L('u', 'c4'), L('c1', 's3'), L('c2', 's3'), L('c3', 's3'), L('c4', 's3')],
      packets: [P('c1', 's3', 0, 800, { color: 'cyan' }), P('c2', 's3', 100, 900, { color: 'cyan' }), P('c4', 's3', 200, 1000, { color: 'cyan' }), P('c3', 's3', 1300, 2100, { color: 'yellow', label: 'reenvio' })],
    },
  },
  {
    title: 'Leitura em escala',
    narration:
      'Para ler em escala, colocamos uma CDN na frente: o arquivo popular é servido da borda, perto do usuário, e o blob store só é consultado quando a CDN não tem a cópia. Também se pode baixar por faixas de bytes, útil para vídeo.',
    scene: {
      nodes: [U('u', 8, 50, 'usuário'), N('cdn', 45, 50, 'CDN', { icon: 'layers', color: 'green', on: true, sub: 'cache na borda' }), N('s3', 85, 50, 'Blob store', { icon: 'inbox', color: 'cyan', sub: 'origem' })],
      links: [L('u', 'cdn'), L('cdn', 's3', { dashed: true })],
      packets: [P('u', 'cdn', 0, 500), P('cdn', 'u', 600, 1100, { color: 'green', label: 'hit' }), P('u', 'cdn', 1500, 2000), P('cdn', 's3', 2000, 2400, { color: 'cyan', label: 'miss' })],
      h: 200,
    },
  },
], [
  ty('Como se chama o envio de um arquivo grande em várias partes paralelas? (em inglês)', ['multipart', 'multipart upload', 'multi-part upload'], 'Multipart upload.'),
  ch('As "pastas" de um bucket S3 são…', ['Prefixos das chaves', 'Diretórios reais no disco', 'Buckets separados', 'Tabelas'], 'O namespace é plano.'),
  ch('Como reduzir a carga de leitura no blob store para arquivos populares?', ['Colocar uma CDN na frente', 'Apagar arquivos antigos', 'Usar SQL', 'Diminuir o tamanho dos buckets'], 'A borda serve os acessos repetidos.'),
]);

const p3 = lesson('storage · durabilidade', [
  {
    title: 'Réplicas',
    narration:
      'Discos quebram todos os dias em um datacenter. Para não perder nada, cada objeto é copiado para várias zonas de disponibilidade, que são prédios separados. Se uma zona inteira cair, as outras ainda têm o arquivo.',
    scene: {
      nodes: [N('w', 12, 50, 'PUT foto', { icon: 'send' }), DB('z1', 50, 15, 'zona A', { color: 'cyan', fill: 0.6 }), DB('z2', 85, 50, 'zona B', { color: 'cyan', fill: 0.6, danger: true }), DB('z3', 50, 85, 'zona C', { color: 'cyan', fill: 0.6 })],
      links: [L('w', 'z1'), L('w', 'z2'), L('w', 'z3')],
      packets: [P('w', 'z1', 0, 700, { color: 'cyan' }), P('w', 'z2', 0, 700, { color: 'cyan' }), P('w', 'z3', 0, 700, { color: 'cyan' })],
      callout: ['green', 'Zona B caiu, e a foto continua em A e C.'],
    },
  },
  {
    title: 'Erasure coding',
    narration:
      'Copiar três vezes custa o triplo de disco. O erasure coding divide o arquivo em pedaços de dados e de paridade: com seis de dados e três de paridade, qualquer três pedaços podem se perder e o arquivo ainda é reconstruído, gastando só 50 por cento a mais.',
    scene: {
      cols: 3, hi: -1,
      cards: [
        { title: '3 réplicas', desc: '200% de espaço extra. Simples e rápido.', color: 'yellow' },
        { title: 'Erasure 6+3', desc: '50% extra. Aguenta perder 3 pedaços.', color: 'green' },
        { title: '11 noves', desc: '99,999999999% de durabilidade no S3.', color: 'cyan' },
      ],
    },
  },
  {
    title: 'Ciclo de vida',
    narration:
      'Nem todo arquivo é acessado com frequência. Regras de ciclo de vida movem objetos antigos para classes mais baratas: de quente para frio e depois para arquivo. E o versionamento protege contra exclusões acidentais.',
    scene: {
      loop: 4500, cols: 3,
      cards: [
        { title: 'Quente', desc: 'Acesso frequente · S3 Standard', color: 'red' },
        { title: 'Frio', desc: 'Acesso raro · Infrequent Access', color: 'blue' },
        { title: 'Arquivo', desc: 'Quase nunca · Glacier, horas para ler', color: 'cyan' },
      ],
    },
  },
], [
  ch('Por que replicar objetos em várias zonas de disponibilidade?', ['Para sobreviver à falha de um datacenter inteiro', 'Para deixar o upload mais rápido', 'Para economizar disco', 'Para criptografar'], 'Durabilidade e disponibilidade.'),
  ch('Qual a vantagem do erasure coding sobre 3 réplicas?', ['Mesma proteção com bem menos espaço extra', 'Leitura mais simples', 'Não precisa de CPU', 'Elimina backups'], 'Paridade em vez de cópias inteiras.'),
  ty('Qual recurso guarda versões antigas para proteger contra exclusão acidental? (em inglês)', ['versioning', 'versionamento'], 'Versioning.'),
]);

export const sd11Lessons = [
  meta('blob-1', 'Blob Store – Parte 1', 'Guardar arquivos grandes fora do banco.', p1),
  meta('blob-2', 'Blob Store – Parte 2', 'Organizar e acessar arquivos em escala.', p2),
  meta('blob-3', 'Blob Store – Parte 3', 'Disponibilidade e durabilidade.', p3),
];

export const sd11Challenge: Question[] = [
  ch('Usuários enviam vídeos de 4 GB e sua API está engasgando. O que fazer?', ['URL pré-assinada + multipart direto para o blob store', 'Aumentar o timeout da API', 'Salvar o vídeo no banco', 'Comprimir no servidor da API'], 'Tire os bytes do caminho da API.'),
  ch('Logs de 2 anos atrás que quase ninguém lê devem ficar em…', ['Classe de arquivo (ex.: Glacier)', 'S3 Standard', 'Redis', 'Disco local'], 'Lifecycle para o mais barato.'),
  ty('Quantos "noves" de durabilidade o S3 anuncia?', ['11', 'onze'], '11 noves.', { placeholder: 'número' }),
];
