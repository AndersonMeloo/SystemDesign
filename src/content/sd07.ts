import type { Question } from '../data/types';
import { C, L, N, P, U, ch, lesson, meta, ty } from './kit';

/* 1. Intro network ------------------------------------------------- */
const intro = lesson('rede · pacotes', [
  {
    title: 'Pacotes',
    narration:
      'Quando você abre um site, os dados não viajam inteiros. Eles são quebrados em pequenos pacotes, cada um com endereço de origem e destino, e viajam pela internet de forma independente.',
    scene: {
      nodes: [U('pc', 8, 50, 'você'), N('r1', 32, 25, 'Roteador', { icon: 'refresh', color: 'cyan' }), N('r2', 55, 75, 'Roteador', { icon: 'refresh', color: 'cyan' }), N('r3', 70, 25, 'Roteador', { icon: 'refresh', color: 'cyan' }), N('s', 92, 50, 'Servidor', { icon: 'server' })],
      links: [L('pc', 'r1'), L('pc', 'r2'), L('r1', 'r3'), L('r2', 'r3'), L('r2', 's'), L('r3', 's')],
      packets: [P('pc', 'r1', 0, 500, { label: '1' }), P('r1', 'r3', 500, 1000, { label: '1' }), P('r3', 's', 1000, 1500, { label: '1' }), P('pc', 'r2', 300, 900, { color: 'cyan', label: '2' }), P('r2', 's', 900, 1600, { color: 'cyan', label: '2' })],
    },
  },
  {
    title: 'Endereços',
    narration:
      'Cada máquina na rede tem um endereço IP, e cada programa escuta em uma porta. O par IP e porta é como o endereço de um prédio e o número do apartamento.',
    scene: {
      nodes: [U('pc', 12, 50, '192.168.0.10'), N('s', 80, 50, 'Servidor', { icon: 'server', sub: '142.250.78.14 : 443' })],
      links: [L('pc', 's', { dashed: true, label: 'IP de destino + porta' })],
      packets: [P('pc', 's', 0, 1000, { label: 'pacote' })],
      h: 200,
    },
  },
  {
    title: 'Camadas',
    narration:
      'A rede é organizada em camadas. Na base, os cabos e o Wi-Fi. Acima, o IP leva o pacote até a máquina certa. Depois, o TCP ou o UDP entregam ao programa certo. E no topo, protocolos de aplicação como HTTP.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'Aplicação', desc: 'HTTP, DNS, SMTP', tag: 'L7', color: 'green' },
        { title: 'Transporte', desc: 'TCP, UDP · portas', tag: 'L4', color: 'blue' },
        { title: 'Rede', desc: 'IP · roteamento', tag: 'L3', color: 'purple' },
        { title: 'Enlace/Física', desc: 'Ethernet, Wi-Fi', tag: 'L1-2', color: 'orange' },
      ],
    },
  },
], [
  ch('Como os dados viajam pela internet?', ['Quebrados em pacotes com origem e destino', 'Como um arquivo inteiro de uma vez', 'Sempre pelo mesmo cabo direto', 'Apenas por satélite'], 'Pacotes roteados de forma independente.'),
  ty('Em qual camada (número) fica o TCP?', ['4', 'l4', 'camada 4'], 'Camada 4, transporte.', { placeholder: 'número' }),
  ch('O que identifica o programa dentro de uma máquina?', ['A porta', 'O endereço MAC', 'O nome do domínio', 'O roteador'], 'IP acha a máquina; porta acha o programa.'),
]);

/* 2. Servers ------------------------------------------------------- */
const servers = lesson('rede · servidores', [
  {
    title: 'O que é',
    narration:
      'Um servidor é só um programa rodando em uma máquina, escutando em uma porta, esperando conexões. A mesma máquina pode rodar vários: um servidor web na porta 443 e um banco na porta 5432.',
    scene: {
      nodes: [N('m', 60, 50, 'Máquina', { icon: 'cpu', w: 120 }), C('p1', 60, 15, ':443 web', { color: 'green' }), C('p2', 60, 85, ':5432 postgres', { color: 'blue' }), U('u', 10, 15, 'navegador'), N('api', 10, 85, 'API', { icon: 'server' })],
      links: [L('u', 'p1'), L('api', 'p2')],
      packets: [P('u', 'p1', 0, 800, { color: 'green' }), P('api', 'p2', 500, 1300, { color: 'blue' })],
    },
  },
  {
    title: 'Portas',
    narration:
      'Algumas portas são convenções: 80 para HTTP, 443 para HTTPS, 22 para SSH, 5432 para Postgres e 6379 para Redis. Saber de cabeça ajuda muito na hora de ler arquiteturas e configurar firewalls.',
    scene: {
      loop: 7500, cols: 5,
      cards: [
        { title: '80', desc: 'HTTP', color: 'yellow' },
        { title: '443', desc: 'HTTPS', color: 'green' },
        { title: '22', desc: 'SSH', color: 'purple' },
        { title: '5432', desc: 'PostgreSQL', color: 'blue' },
        { title: '6379', desc: 'Redis', color: 'red' },
      ],
    },
  },
  {
    title: 'Escalar',
    narration:
      'Para aguentar mais carga, existem dois caminhos. Escala vertical é trocar por uma máquina maior: simples, mas com limite. Escala horizontal é adicionar máquinas: quase sem teto, mas exige servidores stateless e um balanceador.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Vertical (scale up)', desc: 'Mais CPU/RAM na mesma máquina. Fácil, tem teto e ponto único de falha.', color: 'yellow' },
        { title: 'Horizontal (scale out)', desc: 'Mais máquinas. Escala muito, exige LB e stateless.', color: 'green' },
      ],
    },
  },
], [
  ty('Qual é a porta padrão do HTTPS?', ['443'], '443.', { placeholder: 'número' }),
  ch('Adicionar mais servidores atrás de um load balancer é escala…', ['Horizontal', 'Vertical', 'Diagonal', 'Estática'], 'Scale out.'),
  ty('Qual a porta padrão do PostgreSQL?', ['5432'], '5432.', { placeholder: 'número' }),
]);

/* 3. Protocolos e APIs --------------------------------------------- */
const protocolos = lesson('rede · protocolos', [
  {
    title: 'Protocolo',
    narration:
      'Um protocolo é um conjunto de regras para dois lados conversarem: quem fala primeiro, em que formato, e o que fazer quando dá erro. HTTP, TCP e DNS são protocolos.',
    scene: {
      nodes: [U('a', 15, 50, 'A'), U('b', 85, 50, 'B')],
      links: [L('a', 'b', { dashed: true, label: 'regras combinadas' })],
      packets: [P('a', 'b', 0, 800, { label: 'olá' }), P('b', 'a', 1000, 1800, { color: 'green', label: 'olá, pode falar' })],
      h: 180,
    },
  },
  {
    title: 'API',
    narration:
      'Uma API é o contrato que um sistema oferece para outros: quais operações existem, quais dados entram e quais saem. Ela esconde a implementação; o cliente só conhece o contrato.',
    scene: {
      code: { title: 'contrato', lines: ['POST /pedidos', '  body:   { "produtoId": 42, "qtd": 2 }', '  201 ->  { "pedidoId": 981, "status": "criado" }', '  400 ->  { "erro": "qtd deve ser > 0" }'] },
    },
  },
  {
    title: 'Estilos',
    narration:
      'Os estilos mais comuns: REST, baseado em recursos sobre HTTP. GraphQL, em que o cliente pede exatamente os campos que quer. E gRPC, binário e rápido, muito usado entre microserviços.',
    scene: {
      loop: 4500, cols: 3,
      cards: [
        { title: 'REST', desc: 'Recursos + verbos HTTP. JSON.', color: 'green' },
        { title: 'GraphQL', desc: 'Uma rota, cliente escolhe os campos.', color: 'pink' },
        { title: 'gRPC', desc: 'Protobuf binário, HTTP/2, rápido.', color: 'blue' },
      ],
    },
  },
], [
  ch('O que é uma API?', ['O contrato de como outros sistemas interagem com o seu', 'Um tipo de banco de dados', 'Um servidor físico', 'Um protocolo de cabo de rede'], 'Interface + contrato.'),
  ch('Qual estilo deixa o cliente escolher exatamente os campos da resposta?', ['GraphQL', 'REST', 'SOAP', 'FTP'], 'O cliente monta a query.'),
  ty('Qual estilo de API usa Protocol Buffers e HTTP/2, comum entre microserviços?', ['grpc'], 'gRPC.'),
]);

/* 4. HTTP ---------------------------------------------------------- */
const http = lesson('rede · HTTP', [
  {
    title: 'Métodos',
    narration:
      'HTTP define métodos para cada intenção. GET lê, POST cria, PUT substitui, PATCH altera parte, e DELETE remove. Usar o método certo deixa a API previsível.',
    scene: {
      loop: 7500, cols: 5,
      cards: [
        { title: 'GET', desc: 'Ler', color: 'green' },
        { title: 'POST', desc: 'Criar', color: 'orange' },
        { title: 'PUT', desc: 'Substituir', color: 'yellow' },
        { title: 'PATCH', desc: 'Alterar parte', color: 'blue' },
        { title: 'DELETE', desc: 'Remover', color: 'red' },
      ],
    },
  },
  {
    title: 'Status',
    narration:
      'O status code resume o resultado. Faixa 200 é sucesso, 300 é redirecionamento, 400 é erro do cliente, como 404 não encontrado, e 500 é erro do servidor.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: '2xx', desc: '200 OK · 201 Created', color: 'green' },
        { title: '3xx', desc: '301 · 304 Not Modified', color: 'blue' },
        { title: '4xx', desc: '400 · 401 · 404 · 429', color: 'yellow' },
        { title: '5xx', desc: '500 · 502 · 503', color: 'red' },
      ],
    },
  },
  {
    title: 'Requisição',
    narration:
      'Uma requisição tem linha inicial, cabeçalhos e corpo opcional. Cabeçalhos carregam metadados: tipo de conteúdo, autenticação, cache. E com HTTPS tudo isso viaja criptografado por TLS.',
    scene: {
      code: { title: 'HTTP', lines: ['> POST /api/pedidos HTTP/1.1', '> Host: loja.com', '> Authorization: Bearer eyJhbGci...', '> Content-Type: application/json', '> {"produtoId": 42, "qtd": 2}', '', '< HTTP/1.1 201 Created', '< Location: /api/pedidos/981'] },
    },
  },
], [
  ty('Qual método HTTP se usa para criar um recurso?', ['post'], 'POST.', { terminal: true }),
  ty('Qual status indica "não encontrado"?', ['404'], '404 Not Found.', { placeholder: 'código' }),
  ch('Um erro 503 indica um problema de quem?', ['Do servidor', 'Do cliente', 'Do DNS do usuário', 'Do navegador'], '5xx = servidor.'),
]);

/* 5. REST ---------------------------------------------------------- */
const rest = lesson('rede · REST', [
  {
    title: 'Recursos',
    narration:
      'REST organiza a API em recursos, identificados por URLs com substantivos no plural, como barra usuarios e barra pedidos. A ação vem do método HTTP, não do nome da rota.',
    scene: {
      code: { title: 'rotas REST', lines: ['GET    /usuarios          # lista', 'GET    /usuarios/7        # detalhe', 'POST   /usuarios          # cria', 'PATCH  /usuarios/7        # altera', 'DELETE /usuarios/7        # remove', '! POST /criarUsuario       # verbo na URL: evite'] },
    },
  },
  {
    title: 'Stateless',
    narration:
      'Cada requisição REST é independente e carrega tudo o que precisa, como o token de autenticação. O servidor não lembra da requisição anterior, e isso facilita escalar e cachear.',
    scene: {
      nodes: [U('c', 10, 50, 'cliente'), N('s1', 75, 22, 'API 1', { icon: 'server' }), N('s2', 75, 78, 'API 2', { icon: 'server' })],
      links: [L('c', 's1'), L('c', 's2')],
      packets: [P('c', 's1', 0, 700, { label: 'GET + token' }), P('c', 's2', 1000, 1700, { label: 'GET + token' })],
    },
  },
  {
    title: 'Idempotência',
    narration:
      'GET, PUT e DELETE são idempotentes: repetir a mesma chamada não muda o resultado. POST não é: repetir pode criar dois pedidos. Por isso pagamentos usam uma chave de idempotência no cabeçalho.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Idempotentes', desc: 'GET, PUT, DELETE: repetir dá o mesmo resultado.', color: 'green' },
        { title: 'Não idempotente', desc: 'POST: repetir pode duplicar. Use Idempotency-Key.', color: 'red' },
      ],
    },
  },
], [
  ty('Escreva a rota REST para apagar o usuário 7 (método e caminho):', ['delete /usuarios/7', 'delete /users/7'], 'DELETE /usuarios/7.', { terminal: true }),
  ch('Qual método NÃO é idempotente?', ['POST', 'GET', 'PUT', 'DELETE'], 'Cada POST pode criar um novo recurso.'),
  ch('Qual rota segue melhor o estilo REST?', ['GET /pedidos/15', 'GET /buscarPedido?id=15', 'POST /pedido/buscar', 'GET /getPedido15'], 'Substantivo + id, ação no método.'),
]);

/* 6. TCP UDP RPC --------------------------------------------------- */
const tcp = lesson('rede · transporte', [
  {
    title: 'TCP',
    narration:
      'O TCP garante entrega, ordem e controle de fluxo. Antes de enviar dados ele faz o three-way handshake: o cliente manda SYN, o servidor responde SYN-ACK, e o cliente confirma com ACK.',
    scene: {
      nodes: [U('c', 15, 50, 'cliente'), N('s', 85, 50, 'servidor', { icon: 'server' })],
      links: [L('c', 's', { dashed: true })],
      loop: 3600,
      packets: [P('c', 's', 0, 900, { label: 'SYN' }), P('s', 'c', 1000, 1900, { color: 'blue', label: 'SYN-ACK' }), P('c', 's', 2000, 2900, { color: 'green', label: 'ACK' })],
      h: 200,
    },
  },
  {
    title: 'UDP',
    narration:
      'O UDP é o oposto: sem conexão, sem garantia de entrega ou ordem. Ele só dispara os pacotes. É perfeito quando velocidade importa mais que perfeição: chamadas de vídeo, jogos online e consultas DNS.',
    scene: {
      nodes: [U('c', 15, 50, 'jogo'), N('s', 85, 50, 'servidor', { icon: 'server' })],
      links: [L('c', 's', { dashed: true })],
      packets: [P('c', 's', 0, 600, { color: 'cyan' }), P('c', 's', 300, 900, { color: 'cyan' }), P('c', 's', 600, 1000, { color: 'red', label: 'perdido' }), P('c', 's', 900, 1500, { color: 'cyan' })],
      h: 200,
    },
  },
  {
    title: 'RPC',
    narration:
      'RPC, Remote Procedure Call, faz uma chamada pela rede parecer uma função local: calcularFrete de cep. O gRPC, do Google, é a implementação mais popular, com contrato tipado e mensagens binárias.',
    scene: {
      code: { title: 'frete.proto', lines: ['service Frete {', '  rpc Calcular (FreteReq) returns (FreteResp);', '}', '// no cliente: resp = frete.Calcular({ cep: "01001-000" })'] },
    },
  },
], [
  ty('Qual a terceira mensagem do three-way handshake?', ['ack'], 'SYN → SYN-ACK → ACK.', { terminal: true }),
  ch('Qual protocolo usar para uma chamada de vídeo em tempo real?', ['UDP', 'TCP', 'FTP', 'SMTP'], 'Um quadro perdido é melhor que um quadro atrasado.'),
  ch('O que o TCP garante que o UDP não garante?', ['Entrega e ordem', 'Velocidade máxima', 'Criptografia', 'Endereço IP'], 'Confiabilidade.'),
]);

/* 7. Real time ----------------------------------------------------- */
const realtime = lesson('rede · tempo real', [
  {
    title: 'Polling',
    narration:
      'No polling, o cliente pergunta ao servidor a cada poucos segundos se há novidade. É simples, mas a maioria das respostas volta vazia, desperdiçando rede e servidor.',
    scene: {
      nodes: [U('c', 15, 50, 'cliente'), N('s', 85, 50, 'servidor', { icon: 'server' })],
      links: [L('c', 's', { dashed: true })],
      packets: [P('c', 's', 0, 500, { label: 'novidade?' }), P('s', 'c', 500, 1000, { color: 'gray', label: 'não' }), P('c', 's', 1500, 2000, { label: 'novidade?' }), P('s', 'c', 2000, 2500, { color: 'gray', label: 'não' })],
      h: 200,
    },
  },
  {
    title: 'Long polling e SSE',
    narration:
      'No long polling, o servidor segura a requisição aberta até ter algo para responder. Já o Server-Sent Events mantém uma conexão HTTP aberta, e o servidor empurra eventos sempre que quiser, só em uma direção.',
    scene: {
      nodes: [U('c', 15, 50, 'cliente'), N('s', 85, 50, 'servidor', { icon: 'server', sub: 'SSE' })],
      links: [L('c', 's', { color: 'green' })],
      packets: [P('s', 'c', 0, 700, { color: 'green', label: 'evento' }), P('s', 'c', 1200, 1900, { color: 'green', label: 'evento' }), P('s', 'c', 2100, 2800, { color: 'green', label: 'evento' })],
      h: 200,
    },
  },
  {
    title: 'WebSocket',
    narration:
      'O WebSocket abre uma conexão persistente e full-duplex: cliente e servidor mandam mensagens a qualquer momento, nos dois sentidos. É o padrão para chats, jogos e colaboração em tempo real.',
    scene: {
      nodes: [U('c', 15, 50, 'cliente'), N('s', 85, 50, 'servidor', { icon: 'server', sub: 'ws://' })],
      links: [L('c', 's', { color: 'purple' })],
      packets: [P('c', 's', 0, 700, { color: 'purple', label: 'msg' }), P('s', 'c', 300, 1000, { color: 'green', label: 'msg' }), P('s', 'c', 1300, 2000, { color: 'green', label: 'msg' }), P('c', 's', 1700, 2400, { color: 'purple', label: 'msg' })],
      h: 200,
    },
  },
], [
  ty('Qual protocolo oferece comunicação full-duplex persistente entre navegador e servidor?', ['websocket', 'websockets', 'ws'], 'WebSocket.'),
  ch('Um painel que só recebe atualizações do servidor (sem enviar) pode usar…', ['Server-Sent Events', 'FTP', 'SMTP', 'UDP puro no navegador'], 'SSE: servidor → cliente.'),
  ch('Qual o problema do polling curto?', ['Muitas requisições voltam vazias, desperdiçando recursos', 'Não funciona em HTTP', 'Exige UDP', 'Nunca recebe dados'], 'Pergunta mesmo sem novidade.'),
]);

/* 8. Estado na web ------------------------------------------------- */
const estado = lesson('rede · estado', [
  {
    title: 'Sem memória',
    narration:
      'O HTTP é stateless: cada requisição chega sem lembrar das anteriores. Então como o site sabe que você está logado? Precisamos carregar o estado junto com cada requisição.',
    scene: {
      nodes: [U('c', 15, 50, 'você'), N('s', 85, 50, 'servidor', { icon: 'server', sub: 'quem é você?' })],
      links: [L('c', 's', { dashed: true })],
      packets: [P('c', 's', 0, 900, { label: 'GET /carrinho' }), P('s', 'c', 1100, 2000, { color: 'red', label: '401' })],
      h: 200,
    },
  },
  {
    title: 'Cookie e sessão',
    narration:
      'Com sessões, depois do login o servidor cria um registro de sessão, normalmente no Redis, e devolve um cookie com o id. O navegador envia esse cookie em toda requisição e o servidor consulta a sessão.',
    scene: {
      nodes: [U('c', 10, 50, 'navegador'), N('s', 50, 50, 'API', { icon: 'server' }), N('r', 88, 50, 'Redis', { icon: 'db', color: 'red', sub: 'sess:abc → user 42' })],
      links: [L('c', 's'), L('s', 'r')],
      packets: [P('c', 's', 0, 600, { label: 'Cookie: sid=abc' }), P('s', 'r', 600, 1100, { color: 'red' }), P('r', 's', 1200, 1600, { color: 'green' }), P('s', 'c', 1700, 2300, { color: 'green', label: '200' })],
    },
  },
  {
    title: 'Token (JWT)',
    narration:
      'Com tokens, o servidor entrega um JWT assinado contendo quem você é. O cliente envia no cabeçalho Authorization, e qualquer servidor valida a assinatura sem consultar nada. O custo: revogar um token antes de expirar é difícil.',
    scene: {
      code: { title: 'JWT', lines: ['> Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.sig', '# header.payload.assinatura', '# payload: { "sub": "42", "role": "admin", "exp": 1767225600 }'] },
      cols: 2, hi: -1,
      cards: [
        { title: 'Sessão', desc: 'Estado no servidor. Fácil revogar. Precisa de store.', color: 'blue' },
        { title: 'JWT', desc: 'Estado no token. Sem consulta. Difícil revogar.', color: 'orange' },
      ],
    },
  },
], [
  ch('Por que precisamos de cookies ou tokens?', ['Porque o HTTP é stateless', 'Porque o TCP perde pacotes', 'Para acelerar o DNS', 'Para comprimir respostas'], 'Cada requisição precisa carregar a identidade.'),
  ty('Em qual cabeçalho HTTP normalmente vai o JWT?', ['authorization'], 'Authorization: Bearer <token>.', { terminal: true }),
  ch('Qual a desvantagem do JWT em relação à sessão no servidor?', ['Difícil revogar antes de expirar', 'Precisa consultar o banco a cada requisição', 'Não funciona com HTTPS', 'Não pode conter dados'], 'O token é válido até o exp.'),
]);

/* 9. Infra sec ----------------------------------------------------- */
const infraSec = lesson('rede · segurança', [
  {
    title: 'Rede privada',
    narration:
      'Na nuvem, tudo vive dentro de uma rede privada, a VPC. Só o balanceador fica em uma sub-rede pública. Servidores de aplicação e bancos ficam em sub-redes privadas, sem acesso direto da internet.',
    scene: {
      nodes: [U('i', 6, 50, 'internet'), N('lb', 32, 50, 'LB', { icon: 'layers', color: 'green', sub: 'pública' }), N('app', 62, 50, 'App', { icon: 'server', sub: 'privada' }), N('db', 90, 50, 'Banco', { icon: 'db', color: 'blue', sub: 'privada' })],
      links: [L('i', 'lb'), L('lb', 'app'), L('app', 'db'), L('i', 'db', { cut: true })],
      packets: [P('i', 'lb', 0, 500), P('lb', 'app', 500, 1000), P('app', 'db', 1000, 1500, { color: 'blue' })],
    },
  },
  {
    title: 'Firewall',
    narration:
      'Security groups e firewalls liberam só o tráfego necessário: o banco aceita conexões na porta 5432 apenas vindas dos servidores da aplicação. Esse é o princípio do menor privilégio.',
    scene: {
      code: { title: 'security group', lines: ['regra: sg-banco', '  permitir TCP 5432 de sg-app', '  negar todo o resto', '! tentativa 5432 de 203.0.113.9 → bloqueada'] },
    },
  },
  {
    title: 'Camadas',
    narration:
      'Segurança é em camadas: TLS em todo tráfego, acesso administrativo só por VPN ou bastion, segredos em um cofre, atualizações em dia, e proteção contra DDoS na borda.',
    scene: {
      loop: 7500, cols: 5,
      cards: [
        { title: 'TLS', desc: 'Criptografia em trânsito', color: 'green' },
        { title: 'VPN/Bastion', desc: 'Acesso admin controlado', color: 'blue' },
        { title: 'Segredos', desc: 'Vault / Secrets Manager', color: 'purple' },
        { title: 'Patches', desc: 'Sistemas atualizados', color: 'yellow' },
        { title: 'Anti-DDoS', desc: 'Proteção na borda', color: 'red' },
      ],
    },
  },
], [
  ch('Onde o banco de dados deve ficar?', ['Em uma sub-rede privada, sem acesso direto da internet', 'Em uma sub-rede pública', 'Exposto com senha forte', 'No mesmo IP do load balancer'], 'Só a aplicação alcança o banco.'),
  ty('Como se chama o princípio de dar só as permissões estritamente necessárias? (menor …)', ['privilegio', 'menor privilegio', 'least privilege', 'privilégio', 'menor privilégio'], 'Princípio do menor privilégio.'),
  ch('O que o TLS protege?', ['Os dados em trânsito na rede', 'Os dados no disco', 'Contra bugs de código', 'Contra quedas de energia'], 'Criptografia em trânsito.'),
]);

/* 10. WAF ---------------------------------------------------------- */
const waf = lesson('rede · WAF', [
  {
    title: 'O que é',
    narration:
      'O WAF, Web Application Firewall, fica na frente da aplicação e inspeciona as requisições HTTP. Um firewall comum olha IP e porta; o WAF olha o conteúdo: URL, cabeçalhos e corpo.',
    scene: {
      nodes: [U('u', 8, 25, 'usuário'), U('h', 8, 75, 'atacante', { danger: true }), N('w', 45, 50, 'WAF', { icon: 'lock', color: 'red', on: true }), N('app', 85, 50, 'App', { icon: 'server' })],
      links: [L('u', 'w'), L('h', 'w'), L('w', 'app')],
      packets: [P('u', 'w', 0, 600), P('w', 'app', 600, 1200, { color: 'green' }), P('h', 'w', 300, 900, { color: 'red', label: "' OR 1=1 --" })],
    },
  },
  {
    title: 'Ataques',
    narration:
      'Ele bloqueia padrões conhecidos: SQL injection, quando o atacante injeta SQL em um campo; XSS, quando injeta JavaScript; além de bots e scanners. Muitos usam regras prontas, como o OWASP Core Rule Set.',
    scene: {
      code: { title: 'logs do WAF', lines: ["! BLOQUEADO  GET /produtos?id=1' OR '1'='1     regra: SQLi", '! BLOQUEADO  POST /comentario  <script>alert(1)</script>   regra: XSS', '! BLOQUEADO  2.000 req/min do mesmo IP   regra: rate', '< PERMITIDO  GET /produtos?id=42'] },
    },
  },
  {
    title: 'Limites',
    narration:
      'O WAF é uma camada extra, não substitui código seguro. Consultas parametrizadas, validação de entrada e escape de saída continuam obrigatórios. Exemplos: AWS WAF, Cloudflare e ModSecurity.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'WAF', desc: 'Bloqueia padrões maliciosos na borda.', color: 'red' },
        { title: 'Código seguro', desc: 'Queries parametrizadas, validação, escape.', color: 'green' },
      ],
    },
  },
], [
  ty('Qual ataque injeta comandos SQL em um campo de entrada? (nome em inglês)', ['sql injection', 'sqli', 'injecao de sql', 'injeção de sql'], 'SQL injection.'),
  ch('Qual a diferença entre WAF e firewall de rede?', ['O WAF inspeciona o conteúdo HTTP; o firewall olha IP e porta', 'Não há diferença', 'O firewall entende JavaScript', 'O WAF só bloqueia portas'], 'Camada 7 x camadas 3/4.'),
  ch('O WAF dispensa consultas parametrizadas?', ['Não, é uma camada a mais', 'Sim, totalmente', 'Só em APIs REST', 'Só com HTTPS'], 'Defesa em profundidade.'),
]);

export const sd07Lessons = [
  meta('intro-network', 'Introdução de Network', 'Como os dados viajam entre máquinas.', intro),
  meta('servers', 'Servers', 'O que é um servidor e como ele atende requisições.', servers),
  meta('protocolos-apis', 'Protocolos e APIs', 'Regras de comunicação e interfaces.', protocolos),
  meta('http', 'HTTP', 'Métodos, requisições, respostas e status codes.', http),
  meta('rest', 'REST e RESTful', 'Estilo de API baseado em recursos.', rest),
  meta('tcp-udp-rpc', 'TCP, UDP e RPC', 'Entrega confiável vs. rápida e chamadas remotas.', tcp),
  meta('real-time', 'Protocolos Real Time', 'WebSockets e similares.', realtime),
  meta('estado-web', 'Gerenciar Estado na Web', 'Cookies, sessões e tokens.', estado),
  meta('infra-sec', 'Redes e Infra Sec', 'Segurança de rede e infraestrutura.', infraSec),
  meta('waf', 'WAF', 'Firewall de aplicação web.', waf),
];

export const sd07Challenge: Question[] = [
  ch('Um chat em tempo real com mensagens nos dois sentidos deve usar…', ['WebSocket', 'Polling a cada 30 s', 'SMTP', 'DNS'], 'Full-duplex persistente.'),
  ty('Qual status HTTP indica que o recurso foi criado?', ['201', '201 created'], '201 Created.', { placeholder: 'código' }),
  ch('Por que DNS e jogos costumam usar UDP?', ['Baixa latência importa mais que garantia de entrega', 'UDP é mais seguro', 'TCP não funciona na internet', 'UDP garante ordem'], 'Velocidade acima de confiabilidade.'),
  ty('Escreva o método e a rota REST para listar pedidos:', ['get /pedidos', 'get /orders'], 'GET /pedidos.', { terminal: true }),
  ch('Quem deve conseguir acessar a porta 5432 do banco?', ['Apenas os servidores da aplicação', 'Qualquer IP com senha', 'Somente o load balancer público', 'A internet inteira'], 'Menor privilégio.'),
];
