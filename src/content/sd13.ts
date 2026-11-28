import type { Question } from '../data/types';
import { L, N, P, U, ch, lesson, meta, ty } from './kit';

const cdn = lesson('rede · CDN', [
  {
    title: 'Distância',
    narration:
      'Se o seu servidor está na Virgínia e o usuário em São Paulo, cada imagem atravessa milhares de quilômetros. A física cobra: cerca de cento e cinquenta milissegundos só de ida e volta, para cada arquivo.',
    scene: {
      big: { label: 'São Paulo → Virgínia → São Paulo', value: '~150 ms', tone: 'red' },
      nodes: [U('u', 10, 50, 'São Paulo'), N('o', 88, 50, 'Origem', { icon: 'server', sub: 'Virgínia' })],
      links: [L('u', 'o', { dashed: true, label: '8.000 km' })],
      packets: [P('u', 'o', 0, 1200), P('o', 'u', 1300, 2500, { color: 'blue', label: 'logo.png' })],
      h: 180,
    },
  },
  {
    title: 'Borda',
    narration:
      'A CDN espalha servidores de borda pelo mundo. O usuário é atendido pelo ponto mais próximo. Na primeira vez a borda busca na origem; depois, serve a cópia em cache, em poucos milissegundos.',
    scene: {
      loop: 3600,
      nodes: [U('u', 8, 50, 'São Paulo'), N('e', 42, 50, 'Borda SP', { icon: 'layers', color: 'green', on: true, sub: 'cache' }), N('o', 88, 50, 'Origem', { icon: 'server', sub: 'Virgínia' })],
      links: [L('u', 'e'), L('e', 'o', { dashed: true })],
      packets: [P('u', 'e', 0, 400), P('e', 'o', 400, 1200, { color: 'gray', label: 'miss' }), P('o', 'e', 1200, 2000, { color: 'blue' }), P('e', 'u', 2000, 2400, { color: 'green' }), P('u', 'e', 2700, 3000), P('e', 'u', 3000, 3300, { color: 'green', label: 'hit 8 ms' })],
      h: 200,
    },
  },
  {
    title: 'O que servir',
    narration:
      'CDNs brilham com conteúdo estático: imagens, CSS, JavaScript, vídeos e downloads. Também protegem a origem, absorvendo picos e ataques. Exemplos: Cloudflare, CloudFront, Akamai e Fastly.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'Imagens', desc: 'jpg, png, webp', color: 'green' },
        { title: 'CSS e JS', desc: 'bundles do site', color: 'blue' },
        { title: 'Vídeo', desc: 'streaming em pedaços', color: 'purple' },
        { title: 'Proteção', desc: 'absorve DDoS e picos', color: 'red' },
      ],
    },
  },
], [
  ch('Qual o principal ganho de uma CDN?', ['Servir o conteúdo de um ponto próximo do usuário', 'Substituir o banco de dados', 'Gerar ids únicos', 'Autenticar usuários'], 'Menos distância, menos latência.'),
  ch('Na primeira requisição de um arquivo em uma borda, o que acontece?', ['Miss: a borda busca na origem e guarda a cópia', 'Hit imediato', 'Erro 404', 'O usuário baixa da origem diretamente sempre'], 'Depois vira hit.'),
  ty('Como se chama o servidor original de onde a CDN busca o conteúdo? (em inglês)', ['origin', 'origem', 'origin server'], 'Origin.'),
]);

const mais = lesson('rede · CDN avançado', [
  {
    title: 'Cache-Control',
    narration:
      'Quem diz por quanto tempo a CDN pode guardar um arquivo é a origem, pelo cabeçalho Cache-Control. Max-age de um ano para arquivos que nunca mudam; no-store para dados privados que nunca devem ser cacheados.',
    scene: {
      code: { title: 'cabeçalhos', lines: ['< Cache-Control: public, max-age=31536000, immutable   # app.3f9a2c.js', '< Cache-Control: public, max-age=60                     # /produtos', '< Cache-Control: private, no-store                      # /minha-conta'] },
    },
  },
  {
    title: 'Atualizar',
    narration:
      'E quando o arquivo muda? Uma opção é o purge, invalidar na CDN, que leva tempo e pode custar dinheiro. A melhor é versionar o nome: app ponto 3f9a ponto js vira app ponto 7c1d ponto js. Nome novo, cache novo, na hora.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Purge / invalidation', desc: 'Apaga a cópia nas bordas. Lento e às vezes pago.', color: 'yellow' },
        { title: 'Nome versionado', desc: 'app.7c1d.js: o HTML aponta para o novo arquivo. Instantâneo.', color: 'green' },
      ],
    },
  },
  {
    title: 'Quando compensa',
    narration:
      'A CDN compensa quando há usuários espalhados geograficamente e muito conteúdo repetido. Para uma API com dados diferentes para cada usuário e público em uma só cidade, o ganho é pequeno. Pull CDN busca sob demanda; push CDN recebe o upload antecipado.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Compensa', desc: 'Usuários globais, arquivos estáticos, picos de tráfego.', color: 'green' },
        { title: 'Pouco ganho', desc: 'Dados personalizados, público local, conteúdo que muda sempre.', color: 'gray' },
      ],
    },
  },
], [
  ty('Qual cabeçalho HTTP controla por quanto tempo algo pode ser cacheado?', ['cache-control'], 'Cache-Control.', { terminal: true }),
  ch('Qual a forma mais rápida de garantir que usuários recebam um JS novo?', ['Mudar o nome do arquivo com um hash da versão', 'Esperar o TTL de um ano', 'Pedir para limpar o cache do navegador', 'Desligar a CDN'], 'Cache busting por nome.'),
  ch('A página "minha conta" com dados do usuário deve ter…', ['Cache-Control: private, no-store', 'max-age de um ano', 'Cache público na CDN', 'immutable'], 'Nunca cachear dados privados na borda.'),
]);

export const sd13Lessons = [
  meta('cdn', 'CDN', 'Entrega arquivos do ponto mais próximo do usuário.', cdn),
  meta('cdn-mais', 'Mais sobre CDN', 'Manter conteúdo atualizado e quando a CDN compensa.', mais),
];

export const sd13Challenge: Question[] = [
  ch('Seu e-commerce tem clientes no mundo todo e muitas imagens. A CDN…', ['Compensa muito', 'Não faz diferença', 'Piora a latência', 'Só serve para vídeo'], 'Global + estático = caso ideal.'),
  ty('Diretiva do Cache-Control que proíbe guardar a resposta em qualquer cache:', ['no-store'], 'no-store.', { terminal: true }),
  ch('Qual CDN recebe o conteúdo antecipadamente, antes de alguém pedir?', ['Push CDN', 'Pull CDN', 'Origin CDN', 'Nenhuma'], 'Push: você envia; pull: a borda busca.'),
];
