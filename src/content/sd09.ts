import type { Question } from '../data/types';
import { L, N, P, U, ch, lesson, meta, ty } from './kit';

const dns = lesson('rede · DNS', [
  {
    title: 'A agenda',
    narration:
      'Computadores se encontram por IP, mas pessoas lembram nomes. O DNS é a agenda da internet: traduz loja ponto com para um endereço como 203 ponto 0 ponto 113 ponto 10.',
    scene: {
      nodes: [U('u', 12, 50, 'loja.com?'), N('dns', 50, 50, 'DNS', { icon: 'refresh', color: 'green', on: true }), N('s', 88, 50, '203.0.113.10', { icon: 'server' })],
      links: [L('u', 'dns'), L('dns', 's', { dashed: true })],
      packets: [P('u', 'dns', 0, 700, { label: 'loja.com' }), P('dns', 'u', 900, 1600, { color: 'green', label: '203.0.113.10' })],
      h: 200,
    },
  },
  {
    title: 'Resolução',
    narration:
      'Quando o resolver não sabe a resposta, ele pergunta em cadeia. Primeiro aos servidores raiz, que indicam quem cuida do ponto com. O servidor do ponto com indica o servidor autoritativo de loja ponto com, que finalmente responde o IP.',
    scene: {
      h: 310, loop: 4200,
      nodes: [U('u', 6, 50, 'você'), N('res', 30, 50, 'Resolver', { icon: 'refresh', color: 'green' }), N('root', 70, 12, 'Raiz (.)', { icon: 'server', color: 'gray' }), N('tld', 88, 50, '.com (TLD)', { icon: 'server', color: 'blue' }), N('auth', 70, 88, 'Autoritativo', { icon: 'server', color: 'purple', sub: 'loja.com' })],
      links: [L('u', 'res'), L('res', 'root', { dashed: true }), L('res', 'tld', { dashed: true }), L('res', 'auth', { dashed: true })],
      packets: [P('u', 'res', 0, 500), P('res', 'root', 500, 1000), P('root', 'res', 1000, 1400, { color: 'gray', label: 'pergunte ao .com' }), P('res', 'tld', 1500, 2000), P('tld', 'res', 2000, 2400, { color: 'blue', label: 'pergunte ao ns1' }), P('res', 'auth', 2500, 3000), P('auth', 'res', 3000, 3400, { color: 'purple', label: 'A 203.0.113.10' }), P('res', 'u', 3500, 4000, { color: 'green' })],
    },
  },
  {
    title: 'Registros e TTL',
    narration:
      'As respostas vêm em registros. A aponta para um IPv4, AAAA para IPv6, CNAME é um apelido para outro nome, e MX indica o servidor de e-mail. Cada registro tem um TTL: por quanto tempo pode ficar em cache.',
    scene: {
      code: { title: 'dig loja.com', lines: ['$ dig loja.com', '< loja.com.      300  IN  A      203.0.113.10', '< www.loja.com.  300  IN  CNAME  loja.com.', '< loja.com.      3600 IN  MX     10 mail.loja.com.', '# 300 = TTL em segundos'] },
    },
  },
], [
  ty('Qual tipo de registro DNS aponta um nome para um IPv4?', ['a', 'registro a'], 'Registro A.', { terminal: true }),
  ch('O que significa o TTL de um registro DNS?', ['Por quanto tempo a resposta pode ficar em cache', 'O tempo de carregar a página', 'O número de servidores', 'A prioridade do e-mail'], 'Time To Live.'),
  ty('Qual registro cria um apelido de um nome para outro nome?', ['cname'], 'CNAME.', { terminal: true }),
]);

const ip = lesson('rede · IP', [
  {
    title: 'IPv4',
    narration:
      'O endereço IPv4 tem 32 bits, escritos como quatro números de zero a 255, separados por pontos. Isso dá cerca de 4,3 bilhões de endereços, que já não são suficientes para o mundo todo.',
    scene: {
      big: { label: 'IPv4 · 32 bits', value: '192.168.0.10' },
      cols: 4, loop: 6000,
      cards: [
        { title: '192', desc: '11000000', color: 'blue' },
        { title: '168', desc: '10101000', color: 'blue' },
        { title: '0', desc: '00000000', color: 'blue' },
        { title: '10', desc: '00001010', color: 'blue' },
      ],
    },
  },
  {
    title: 'Público x privado',
    narration:
      'Alguns intervalos são privados, como dez ponto qualquer coisa e 192 ponto 168, e só valem dentro da rede local. Para sair para a internet, o roteador usa NAT: troca o IP privado pelo seu IP público.',
    scene: {
      nodes: [U('a', 8, 25, '192.168.0.10'), U('b', 8, 75, '192.168.0.11'), N('nat', 48, 50, 'Roteador NAT', { icon: 'refresh', color: 'green', sub: 'IP público 177.10.20.30' }), N('s', 88, 50, 'Internet', { icon: 'server' })],
      links: [L('a', 'nat'), L('b', 'nat'), L('nat', 's')],
      packets: [P('a', 'nat', 0, 600), P('nat', 's', 600, 1200, { color: 'green', label: '177.10.20.30' })],
    },
  },
  {
    title: 'IPv6',
    narration:
      'O IPv6 resolve a falta de endereços com 128 bits, escritos em hexadecimal. São endereços suficientes para cada grão de areia da Terra ter vários. E a notação CIDR, como barra 24, indica o tamanho de uma rede.',
    scene: {
      code: { title: 'endereços', lines: ['IPv6: 2001:0db8:85a3:0000:0000:8a2e:0370:7334', 'IPv6 curto: 2001:db8:85a3::8a2e:370:7334', '# CIDR', '10.0.1.0/24   -> 256 endereços (10.0.1.0 a 10.0.1.255)', '10.0.0.0/16   -> 65.536 endereços'] },
    },
  },
], [
  ty('Quantos bits tem um endereço IPv4?', ['32'], '32 bits.', { placeholder: 'número' }),
  ch('Qual destes é um IP privado?', ['192.168.1.20', '8.8.8.8', '142.250.78.14', '1.1.1.1'], '192.168.0.0/16 é privado.'),
  ty('Quantos endereços tem uma rede /24?', ['256'], '2^(32−24) = 256.', { placeholder: 'número' }),
]);

const routing = lesson('rede · DNS routing', [
  {
    title: 'Geo',
    narration:
      'O DNS pode responder IPs diferentes para cada usuário. No roteamento geográfico, quem está no Brasil recebe o IP do datacenter de São Paulo, e quem está na Europa recebe o de Frankfurt. Menos distância, menos latência.',
    scene: {
      nodes: [U('br', 8, 25, 'Brasil'), U('eu', 8, 75, 'Europa'), N('dns', 42, 50, 'DNS', { icon: 'refresh', color: 'green', on: true }), N('sp', 85, 25, 'São Paulo', { icon: 'server', color: 'green' }), N('fr', 85, 75, 'Frankfurt', { icon: 'server', color: 'blue' })],
      links: [L('br', 'dns'), L('eu', 'dns'), L('dns', 'sp', { dashed: true }), L('dns', 'fr', { dashed: true })],
      packets: [P('br', 'dns', 0, 500), P('dns', 'br', 600, 1100, { color: 'green', label: 'IP SP' }), P('eu', 'dns', 1200, 1700), P('dns', 'eu', 1800, 2300, { color: 'blue', label: 'IP FRA' })],
    },
  },
  {
    title: 'Weighted e latência',
    narration:
      'Com roteamento por peso, dez por cento dos usuários recebem a versão nova e noventa por cento a antiga: ótimo para testes. Com roteamento por latência, o DNS escolhe a região que responde mais rápido para cada usuário.',
    scene: {
      loop: 4500, cols: 3,
      cards: [
        { title: 'Geolocation', desc: 'Pela localização do usuário.', color: 'green' },
        { title: 'Weighted', desc: '90% v1 · 10% v2.', color: 'yellow' },
        { title: 'Latency', desc: 'A região mais rápida.', color: 'blue' },
      ],
    },
  },
  {
    title: 'Failover',
    narration:
      'No failover, o DNS faz health check nas regiões. Se São Paulo cai, ele passa a responder o IP da região reserva. O cuidado é o TTL: com TTL alto, os clientes continuam com o IP antigo em cache por mais tempo.',
    scene: {
      nodes: [U('br', 8, 50, 'Brasil'), N('dns', 42, 50, 'DNS', { icon: 'refresh', color: 'green', on: true }), N('sp', 85, 22, 'São Paulo', { icon: 'server', danger: true, sub: 'fora' }), N('va', 85, 78, 'Virgínia', { icon: 'server', color: 'green', sub: 'reserva' })],
      links: [L('br', 'dns'), L('dns', 'sp', { cut: true }), L('dns', 'va', { dashed: true })],
      packets: [P('br', 'dns', 0, 500), P('dns', 'br', 600, 1100, { color: 'green', label: 'IP Virgínia' })],
      callout: ['yellow', 'TTL baixo (ex.: 60 s) = failover mais rápido, mais consultas ao DNS.'],
    },
  },
], [
  ch('Para mandar 5% dos usuários para uma nova versão via DNS, use roteamento…', ['Weighted', 'Geolocation', 'Failover', 'CNAME'], 'Pesos por registro.'),
  ch('Por que o TTL importa no failover?', ['Com TTL alto, clientes mantêm o IP antigo em cache por mais tempo', 'TTL define a senha do DNS', 'TTL alto acelera o failover', 'Não importa'], 'Cache atrasa a troca.'),
  ty('Qual política de roteamento escolhe a região com menor tempo de resposta? (em inglês)', ['latency', 'latency-based', 'latency based'], 'Latency-based routing.'),
]);

export const sd09Lessons = [
  meta('dns', 'DNS', 'Traduz um domínio para o endereço do servidor.', dns),
  meta('ip', 'Endereço de IP', 'O número que identifica cada máquina.', ip),
  meta('dns-routing', 'DNS Routing', 'Mandar o usuário ao melhor servidor por região ou carga.', routing),
];

export const sd09Challenge: Question[] = [
  ch('Qual a ordem da resolução DNS recursiva?', ['Raiz → TLD (.com) → autoritativo', 'Autoritativo → raiz → TLD', 'TLD → raiz → autoritativo', 'Só o autoritativo'], 'Do topo da hierarquia para baixo.'),
  ty('Registro DNS para IPv6:', ['aaaa'], 'AAAA.', { terminal: true }),
  ty('Quantos endereços tem uma rede /16?', ['65536', '65.536'], '2^16 = 65.536.', { placeholder: 'número' }),
  ch('Você vai migrar de servidor amanhã. O que fazer hoje com o TTL?', ['Baixá-lo para a troca propagar rápido', 'Aumentá-lo para 1 semana', 'Apagar o registro', 'Nada'], 'Caches expiram mais rápido.'),
];
