import type { Question } from '../data/types';
import { C, DB, L, N, P, ch, lesson, meta, ty } from './kit';

const sequencer = lesson('distribuído · IDs únicos', [
  {
    title: 'O problema',
    narration:
      'Com um banco só, o auto incremento resolve: 1, 2, 3. Com vários servidores ou shards gerando registros ao mesmo tempo, dois podem gerar o mesmo id. E pedir o próximo número a um banco central vira gargalo e ponto único de falha.',
    scene: {
      nodes: [N('a', 15, 25, 'Shard A', { icon: 'server' }), N('b', 15, 75, 'Shard B', { icon: 'server' }), C('ia', 55, 25, 'id 1001', { danger: true }), C('ib', 55, 75, 'id 1001', { danger: true }), DB('db', 88, 50, 'pedidos', { hot: true })],
      links: [L('a', 'ia'), L('b', 'ib'), L('ia', 'db'), L('ib', 'db')],
      callout: ['red', 'Dois servidores geraram o mesmo id: colisão.'],
    },
  },
  {
    title: 'UUID',
    narration:
      'Uma solução é o UUID: 128 bits aleatórios, gerados em qualquer lugar sem coordenação. A chance de colisão é desprezível. O custo: ocupa mais espaço e não é ordenado, o que piora a inserção em índices.',
    scene: {
      code: { title: 'UUID v4', lines: ['550e8400-e29b-41d4-a716-446655440000', 'f47ac10b-58cc-4372-a567-0e02b2c3d479', '# 128 bits · sem coordenação · sem ordem', '# UUID v7 já vem com timestamp no início, ordenável'] },
    },
  },
  {
    title: 'Snowflake',
    narration:
      'O Snowflake, criado no Twitter, gera ids de 64 bits ordenados por tempo. São 41 bits de timestamp em milissegundos, 10 bits para o id da máquina e 12 bits de sequência. Cada máquina gera até 4096 ids por milissegundo, sem conversar com ninguém.',
    scene: {
      cols: 4, loop: 6000,
      cards: [
        { title: '1 bit', desc: 'Sinal (0)', color: 'gray' },
        { title: '41 bits', desc: 'Timestamp (ms)', color: 'blue' },
        { title: '10 bits', desc: 'Máquina (1024)', color: 'purple' },
        { title: '12 bits', desc: 'Sequência (4096/ms)', color: 'green' },
      ],
      nodes: [N('m1', 20, 50, 'máquina 7', { icon: 'cpu', color: 'purple' }), C('id', 70, 50, '1541815603606036480', { color: 'green', on: true })],
      links: [L('m1', 'id', { dashed: true })],
      packets: [P('m1', 'id', 0, 800, { color: 'green' })],
      h: 140,
    },
  },
  {
    title: 'Ranges',
    narration:
      'Outra técnica é a pré-alocação de faixas: um serviço central entrega blocos, como de mil em mil. O servidor A recebe de 1 a 1000, o B de 1001 a 2000, e só volta a pedir quando o bloco acaba. Pouca coordenação e ids numéricos.',
    scene: {
      nodes: [N('c', 50, 15, 'Ticket server', { icon: 'layers', color: 'yellow' }), N('a', 20, 75, 'Servidor A', { icon: 'server', sub: '1 – 1000' }), N('b', 80, 75, 'Servidor B', { icon: 'server', sub: '1001 – 2000' })],
      links: [L('c', 'a', { dashed: true }), L('c', 'b', { dashed: true })],
      packets: [P('c', 'a', 0, 800, { color: 'yellow', label: 'bloco' }), P('c', 'b', 900, 1700, { color: 'yellow', label: 'bloco' })],
    },
  },
], [
  ty('No Snowflake, quantos bits são de sequência?', ['12'], '12 bits = 4096 ids por ms por máquina.', { placeholder: 'número' }),
  ch('Qual a desvantagem do UUID v4 como chave primária?', ['Não é ordenado e ocupa mais espaço', 'Colide com frequência', 'Precisa de um servidor central', 'Só funciona em NoSQL'], 'Inserções aleatórias fragmentam índices.'),
  ch('Por que o Snowflake não precisa de coordenação a cada id?', ['Cada máquina tem um id próprio embutido no número', 'Ele consulta o banco sempre', 'Ele usa números aleatórios', 'Ele trava uma tabela global'], 'Timestamp + máquina + sequência local.'),
]);

export const sd10Lessons = [meta('sequencer', 'Sequencer', 'IDs únicos e ordenados em muitos servidores.', sequencer)];

export const sd10Challenge: Question[] = [
  ty('Quantos bits tem um id Snowflake no total?', ['64'], '64 bits.', { placeholder: 'número' }),
  ch('Você precisa de ids únicos, ordenados por tempo e numéricos em 50 servidores. Melhor opção?', ['Snowflake', 'Auto incremento em um banco só', 'UUID v4', 'Timestamp em segundos'], 'Ordenado, distribuído, 64 bits.'),
  ty('Quantos bits tem um UUID?', ['128'], '128 bits.', { placeholder: 'número' }),
];
