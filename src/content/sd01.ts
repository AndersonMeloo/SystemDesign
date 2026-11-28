import type { Question } from '../data/types';
import { DB, L, N, P, U, ch, lesson, meta, ty } from './kit';

const oQueE = lesson('arquitetura · visão geral', [
  {
    title: 'A ideia',
    narration:
      'System Design é planejar como as partes de um sistema se conectam e crescem. Todo sistema começa simples: um usuário, um servidor e um banco de dados.',
    scene: {
      nodes: [U('u', 12, 50, 'usuário'), N('s', 50, 50, 'Servidor', { icon: 'server', color: 'orange' }), DB('db', 86, 50, 'banco')],
      links: [L('u', 's', { dashed: true }), L('s', 'db', { dashed: true })],
      packets: [P('u', 's', 0, 700), P('s', 'db', 700, 1300, { color: 'blue' }), P('db', 's', 1400, 1900, { color: 'blue' }), P('s', 'u', 1900, 2600, { color: 'green', label: 'resposta' })],
      callout: ['blue', 'Cliente → servidor → banco: o desenho mais simples possível.'],
    },
  },
  {
    title: 'Crescimento',
    narration:
      'Quando os usuários se multiplicam, um único servidor vira gargalo. A CPU sobe, as respostas demoram, e se ele cair, o sistema inteiro cai junto. Isso é um ponto único de falha.',
    scene: {
      nodes: [
        U('u', 12, 15), U('u2', 12, 38), U('u3', 12, 62), U('u4', 12, 85),
        N('s', 50, 50, 'Servidor', { icon: 'server', danger: true, sub: 'CPU 97%' }), DB('db', 86, 50, 'banco', { fill: 0.8 }),
      ],
      links: [L('u', 's'), L('u2', 's'), L('u3', 's'), L('u4', 's'), L('s', 'db')],
      packets: [P('u', 's', 0, 600), P('u2', 's', 200, 800), P('u3', 's', 400, 1000), P('u4', 's', 600, 1200), P('u', 's', 1500, 2100), P('u3', 's', 1700, 2300)],
      meters: [{ label: 'CPU do servidor', value: 97 }],
      callout: ['red', 'Um servidor só: gargalo e ponto único de falha.'],
    },
  },
  {
    title: 'As peças',
    narration:
      'System Design é escolher as peças certas. Um balanceador de carga divide o tráfego entre servidores, um cache responde rápido, uma fila tira trabalho pesado da requisição, e réplicas aliviam o banco. Cada peça resolve um gargalo e traz um custo.',
    scene: {
      h: 320,
      nodes: [
        U('u', 6, 50), N('lb', 24, 50, 'Load Balancer', { icon: 'layers', color: 'green' }),
        N('s1', 46, 22, 'API 1', { icon: 'server' }), N('s2', 46, 50, 'API 2', { icon: 'server' }), N('s3', 46, 78, 'API 3', { icon: 'server' }),
        N('c', 70, 18, 'Cache', { icon: 'zap', color: 'red' }), N('q', 70, 82, 'Fila', { icon: 'inbox', color: 'purple' }), DB('db', 90, 50, 'banco'),
      ],
      links: [L('u', 'lb'), L('lb', 's1'), L('lb', 's2'), L('lb', 's3'), L('s1', 'c'), L('s2', 'db'), L('s3', 'q'), L('c', 'db', { dim: true })],
      packets: [P('u', 'lb', 0, 500), P('lb', 's1', 500, 900), P('lb', 's2', 1100, 1500), P('lb', 's3', 1700, 2100), P('s1', 'c', 900, 1300, { color: 'red' }), P('s3', 'q', 2100, 2500, { color: 'purple' })],
    },
  },
  {
    title: 'Trade-offs',
    narration:
      'Não existe arquitetura perfeita, existem trade-offs. Mais consistência pode custar latência, mais disponibilidade custa dinheiro, e mais peças trazem mais complexidade. O trabalho é equilibrar tudo isso de acordo com os requisitos.',
    scene: {
      loop: 6000,
      cards: [
        { title: 'Escalabilidade', desc: 'Aguentar mais carga adicionando recursos.', color: 'orange', icon: 'layers' },
        { title: 'Disponibilidade', desc: 'Continuar no ar mesmo com falhas.', color: 'green', icon: 'check' },
        { title: 'Latência', desc: 'Quanto tempo cada resposta leva.', color: 'blue', icon: 'zap' },
        { title: 'Consistência', desc: 'Todos verem o mesmo dado ao mesmo tempo.', color: 'purple', icon: 'db' },
        { title: 'Custo', desc: 'Servidores, licenças e pessoas para manter.', color: 'yellow', icon: 'cpu' },
        { title: 'Complexidade', desc: 'Quanto mais peças, mais pontos de falha.', color: 'red', icon: 'alert' },
      ],
      cols: 3,
    },
  },
], [
  ch('O que é System Design?', [
    'Planejar como as partes de um sistema se conectam e crescem',
    'Escolher a linguagem de programação do projeto',
    'Desenhar as telas do aplicativo',
    'Escrever testes automatizados',
  ], 'É a arquitetura: componentes, como conversam e como escalam.'),
  ch('Por que um único servidor vira problema quando o sistema cresce?', [
    'Tem capacidade limitada e é um ponto único de falha',
    'Porque servidores não aceitam conexões HTTP',
    'Porque o banco de dados para de funcionar',
    'Porque usuários não podem compartilhar servidor',
  ], 'Capacidade limitada + se cair, tudo cai.'),
  ty('Como se chama, em inglês, o componente que distribui as requisições entre vários servidores?', ['load balancer', 'loadbalancer', 'balanceador de carga', 'lb'],
    'Load balancer (balanceador de carga).', { hint: 'load …' }),
]);

const clientServer = lesson('rede · cliente e servidor', [
  {
    title: 'O modelo',
    narration:
      'No modelo cliente-servidor, o cliente, como o navegador ou o aplicativo, faz um pedido. O servidor recebe, processa e devolve uma resposta. Quem sempre começa a conversa é o cliente.',
    scene: {
      nodes: [U('c', 15, 50, 'cliente', { on: true, color: 'blue' }), N('s', 80, 50, 'Servidor', { icon: 'server', color: 'orange' })],
      links: [L('c', 's', { dashed: true })],
      packets: [P('c', 's', 0, 900, { label: 'pedido' }), P('s', 'c', 1400, 2300, { color: 'green', label: 'resposta' })],
      h: 220,
    },
  },
  {
    title: 'Requisição',
    narration:
      'Na web, esse pedido é uma requisição HTTP: um método, como GET, um caminho e cabeçalhos. A resposta volta com um código de status, como duzentos, e um corpo, geralmente em JSON ou HTML.',
    scene: {
      code: {
        title: 'HTTP',
        lines: ['> GET /produtos/42 HTTP/1.1', '> Host: loja.com', '> Accept: application/json', '', '< HTTP/1.1 200 OK', '< Content-Type: application/json', '< {"id": 42, "nome": "Teclado", "preco": 199.9}'],
      },
      callout: ['blue', '"> " é o que o cliente envia, "< " é o que o servidor responde.'],
    },
  },
  {
    title: 'Stateless',
    narration:
      'Um servidor atende muitos clientes ao mesmo tempo. Quando ele não guarda nada da conversa entre uma requisição e outra, dizemos que ele é stateless. Isso permite colocar vários servidores iguais lado a lado.',
    scene: {
      nodes: [U('a', 12, 18, 'app'), U('b', 12, 50, 'navegador'), U('c', 12, 82, 'outro serviço'), N('s1', 70, 32, 'Servidor 1', { icon: 'server' }), N('s2', 70, 68, 'Servidor 2', { icon: 'server' })],
      links: [L('a', 's1'), L('b', 's2'), L('c', 's1'), L('b', 's1', { dim: true })],
      packets: [P('a', 's1', 0, 700), P('b', 's2', 300, 1000), P('c', 's1', 600, 1300), P('b', 's1', 1600, 2300)],
      callout: ['green', 'Sem estado no servidor, qualquer instância pode atender qualquer requisição.'],
    },
  },
  {
    title: 'Cadeia',
    narration:
      'Na prática, o servidor também é cliente de outros serviços. Ele consulta o banco, chama APIs de pagamento ou de frete. Um sistema inteiro é uma cadeia de clientes e servidores.',
    scene: {
      nodes: [U('u', 8, 50, 'cliente'), N('api', 38, 50, 'API', { icon: 'server' }), DB('db', 70, 22, 'banco'), N('pay', 72, 78, 'Pagamentos', { icon: 'cpu', color: 'green' })],
      links: [L('u', 'api'), L('api', 'db'), L('api', 'pay')],
      packets: [P('u', 'api', 0, 600), P('api', 'db', 600, 1100, { color: 'blue' }), P('api', 'pay', 1200, 1700, { color: 'green' }), P('api', 'u', 2000, 2600, { color: 'green' })],
    },
  },
], [
  ch('Quem inicia a comunicação no modelo cliente-servidor?', ['O cliente', 'O servidor', 'O banco de dados', 'O DNS'], 'O cliente sempre pede; o servidor responde.'),
  ty('Qual código de status HTTP indica sucesso?', ['200', '200 ok'], '200 OK.', { placeholder: 'número' }),
  ch('O que significa um servidor ser stateless?', [
    'Ele não guarda estado da sessão entre requisições',
    'Ele não tem banco de dados',
    'Ele nunca responde com erro',
    'Ele só aceita requisições GET',
  ], 'Cada requisição carrega tudo o que precisa, então qualquer instância atende.'),
]);

export const sd01Lessons = [
  meta('o-que-e-system-design', 'O que é System Design?', 'Planejar como as partes de um sistema se conectam e crescem.', oQueE),
  meta('client-server', 'Client Server', 'O modelo de pedido e resposta entre cliente e servidor.', clientServer),
];

export const sd01Challenge: Question[] = [
  ch('Seu único servidor caiu e o site inteiro saiu do ar. Qual o nome desse problema?', ['Ponto único de falha', 'Cache miss', 'Deadlock', 'Hot partition'], 'Single point of failure.'),
  ty('Qual método HTTP é usado para LER um recurso?', ['get'], 'GET lê sem alterar.', { terminal: true }),
  ch('Por que servidores stateless facilitam escalar?', [
    'Qualquer instância pode atender qualquer requisição',
    'Eles não precisam de CPU',
    'Eles dispensam banco de dados',
    'Eles respondem sempre do cache',
  ], 'Sem estado local, basta adicionar mais instâncias atrás de um load balancer.'),
  ch('Qual frase descreve melhor um trade-off?', [
    'Ganhar disponibilidade pode custar consistência ou dinheiro',
    'Toda arquitetura correta é perfeita em tudo',
    'Mais servidores sempre deixam o sistema mais simples',
    'Latência não importa para o usuário',
  ], 'Toda decisão de arquitetura troca uma qualidade por outra.'),
];
