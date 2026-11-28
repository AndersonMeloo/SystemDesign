import type { Question } from '../data/types';
import { DB, L, N, P, ch, lesson, meta, ty } from './kit';

const nosql = lesson('banco · NoSQL', [
  {
    title: 'Por quê',
    narration:
      'NoSQL nasceu quando empresas como Google e Amazon precisaram de bancos que escalassem horizontalmente em milhares de máquinas. Em troca, abriram mão de parte do modelo relacional, como JOINs e esquema rígido.',
    scene: {
      nodes: [N('api', 12, 50, 'API', { icon: 'server' }), DB('n1', 45, 20, 'nó 1', { color: 'yellow' }), DB('n2', 70, 50, 'nó 2', { color: 'yellow' }), DB('n3', 45, 80, 'nó 3', { color: 'yellow' }), DB('n4', 92, 50, 'nó 4', { color: 'yellow' })],
      links: [L('api', 'n1'), L('api', 'n2'), L('api', 'n3'), L('n2', 'n4', { dashed: true })],
      packets: [P('api', 'n1', 0, 600, { color: 'yellow' }), P('api', 'n2', 300, 900, { color: 'yellow' }), P('api', 'n3', 600, 1200, { color: 'yellow' })],
      callout: ['yellow', 'Escala horizontal: mais nós, mais capacidade.'],
    },
  },
  {
    title: 'Documento',
    narration:
      'No banco de documentos, como o MongoDB, cada registro é um JSON. Documentos da mesma coleção podem ter campos diferentes, e dados que andam juntos ficam juntos, sem JOIN.',
    scene: {
      code: { title: 'MongoDB', lines: ['db.pedidos.insertOne({', '  cliente: { nome: "Ana", email: "ana@ex.com" },', '  itens: [ { sku: "TEC-1", qtd: 1, preco: 199.9 } ],', '  status: "pago"', '})'] },
    },
  },
  {
    title: 'Chave-valor',
    narration:
      'No chave-valor, como Redis e DynamoDB, você só acessa pela chave: SET guarda, GET lê. É o modelo mais simples e mais rápido, perfeito para cache, sessões e contadores.',
    scene: {
      code: { title: 'redis-cli', lines: ['$ SET sessao:abc123 "user=42" EX 3600', '< OK', '$ GET sessao:abc123', '< "user=42"', '$ INCR visitas:home', '< (integer) 1043'] },
    },
  },
  {
    title: 'Trade-offs',
    narration:
      'O custo do NoSQL: consultas precisam ser planejadas a partir dos padrões de acesso, JOINs não existem ou são limitados, e muitas vezes a consistência é eventual. A regra é modelar pelo jeito que você vai ler os dados.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Ganha', desc: 'Escala horizontal, esquema flexível, baixa latência.', color: 'green' },
        { title: 'Perde', desc: 'JOINs, consultas ad hoc, às vezes consistência forte.', color: 'red' },
      ],
    },
  },
], [
  ch('Qual a principal motivação do NoSQL?', ['Escalar horizontalmente com esquema flexível', 'Substituir o SQL em todos os casos', 'Garantir transações complexas', 'Dispensar servidores'], 'Escala e flexibilidade, abrindo mão de parte do relacional.'),
  ty('Qual comando Redis lê o valor de uma chave?', ['get'], 'GET chave.', { terminal: true }),
  ch('Em NoSQL, como se modela os dados?', ['A partir dos padrões de acesso (como você vai ler)', 'Sempre normalizando ao máximo', 'Igual ao modelo relacional', 'Sem pensar nas consultas'], 'Query-first design.'),
]);

export const sd03Lessons = [meta('nosql-intro', 'NoSQL Intro', 'Bancos não tabulares: documento, chave-valor e outros.', nosql)];

export const sd03Challenge: Question[] = [
  ch('Você precisa guardar perfis com campos que variam muito entre usuários. Qual modelo?', ['Documento', 'Chave-valor puro', 'Time-series', 'Grafo'], 'JSON flexível por documento.'),
  ty('Qual comando Redis grava uma chave?', ['set'], 'SET chave valor.', { terminal: true }),
  ch('Qual afirmação sobre NoSQL é verdadeira?', ['Costuma trocar JOINs e consistência forte por escala', 'Nunca perde dados', 'Sempre é mais rápido que SQL', 'Não pode ser distribuído'], 'É um trade-off, não uma melhoria absoluta.'),
];
