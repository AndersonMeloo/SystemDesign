import type { Question } from '../data/types';
import { L, N, P, U, ch, lesson, meta, ty } from './kit';

const authnz = lesson('segurança · auth', [
  {
    title: 'Quem é',
    narration:
      'Autenticação responde à pergunta: quem é você? É o login, com senha, código no celular ou biometria. Se a identidade não for comprovada, a resposta é quatrocentos e um, Unauthorized.',
    scene: {
      nodes: [U('u', 10, 50, 'usuário'), N('auth', 50, 50, 'Autenticação', { icon: 'user', color: 'pink', on: true }), N('ok', 88, 50, 'Identidade', { icon: 'check', color: 'green', sub: 'user 42' })],
      links: [L('u', 'auth'), L('auth', 'ok')],
      packets: [P('u', 'auth', 0, 700, { label: 'email + senha' }), P('auth', 'ok', 900, 1600, { color: 'green', label: 'token' })],
      h: 200,
    },
  },
  {
    title: 'O que pode',
    narration:
      'Autorização vem depois e responde: o que você pode fazer? Um usuário comum vê os próprios pedidos; um admin vê todos. Se está autenticado mas não tem permissão, a resposta é quatrocentos e três, Forbidden.',
    scene: {
      cols: 2, hi: -1,
      cards: [
        { title: 'Autenticação (AuthN)', desc: 'Quem é você? Falhou → 401 Unauthorized.', color: 'pink', icon: 'user' },
        { title: 'Autorização (AuthZ)', desc: 'O que você pode fazer? Falhou → 403 Forbidden.', color: 'yellow', icon: 'lock' },
      ],
    },
  },
  {
    title: 'RBAC',
    narration:
      'O modelo mais comum é o RBAC, controle por papéis: permissões são dadas a papéis, como admin, editor e leitor, e os usuários recebem papéis. Fica fácil auditar e mudar regras.',
    scene: {
      nodes: [U('ana', 10, 25, 'Ana'), U('bia', 10, 75, 'Bia'), N('adm', 45, 25, 'admin', { icon: 'lock', color: 'red' }), N('lei', 45, 75, 'leitor', { icon: 'user', color: 'blue' }), N('w', 85, 25, 'editar / apagar', { icon: 'check', color: 'red' }), N('r', 85, 75, 'ler', { icon: 'check', color: 'blue' })],
      links: [L('ana', 'adm'), L('bia', 'lei'), L('adm', 'w'), L('adm', 'r'), L('lei', 'r')],
    },
  },
  {
    title: 'OAuth e OIDC',
    narration:
      'Na web moderna, OAuth 2 é o padrão de autorização delegada, como o botão "entrar com Google". O OpenID Connect adiciona a camada de identidade por cima, com um ID token que diz quem é o usuário.',
    scene: {
      nodes: [U('u', 8, 50, 'usuário'), N('app', 38, 50, 'Seu app', { icon: 'server' }), N('idp', 75, 20, 'Google (IdP)', { icon: 'lock', color: 'green' }), N('api', 75, 80, 'Sua API', { icon: 'server', color: 'blue' })],
      links: [L('u', 'app'), L('app', 'idp', { dashed: true }), L('app', 'api')],
      packets: [P('app', 'idp', 0, 700, { label: 'login' }), P('idp', 'app', 900, 1600, { color: 'green', label: 'tokens' }), P('app', 'api', 1800, 2500, { color: 'blue', label: 'Bearer' })],
    },
  },
], [
  ty('Status HTTP quando o usuário NÃO está autenticado:', ['401'], '401 Unauthorized.', { placeholder: 'código' }),
  ty('Status HTTP quando está autenticado mas sem permissão:', ['403'], '403 Forbidden.', { placeholder: 'código' }),
  ch('"Entrar com Google" usa qual padrão?', ['OAuth 2 / OpenID Connect', 'FTP', 'SMTP', 'RBAC puro'], 'Autorização delegada + identidade.'),
]);

const protecao = lesson('segurança · dados', [
  {
    title: 'Em trânsito',
    narration:
      'Dados em trânsito, viajando pela rede, são protegidos por TLS, o cadeado do HTTPS. Sem isso, qualquer um no meio do caminho, como em um Wi-Fi público, poderia ler senhas e cartões.',
    scene: {
      nodes: [U('u', 10, 50, 'você'), N('s', 85, 50, 'servidor', { icon: 'server' }), U('x', 48, 85, 'espião', { danger: true })],
      links: [L('u', 's', { color: 'green', label: 'TLS 1.3' })],
      packets: [P('u', 's', 0, 1000, { color: 'green', label: '🔒 x9$#a' })],
    },
  },
  {
    title: 'Em repouso',
    narration:
      'Dados em repouso, no disco ou no backup, são criptografados com algoritmos como AES-256. As chaves ficam em um serviço de gerenciamento de chaves, o KMS, nunca no código ou junto dos dados.',
    scene: {
      nodes: [N('app', 15, 50, 'App', { icon: 'server' }), N('kms', 50, 15, 'KMS', { icon: 'lock', color: 'purple', sub: 'chaves' }), N('db', 85, 50, 'Disco', { icon: 'db', color: 'blue', sub: 'AES-256' })],
      links: [L('app', 'kms', { dashed: true }), L('app', 'db')],
      packets: [P('app', 'kms', 0, 600, { color: 'purple', label: 'chave' }), P('app', 'db', 800, 1500, { color: 'blue', label: 'cifrado' })],
    },
  },
  {
    title: 'Senhas',
    narration:
      'Senhas nunca são criptografadas para depois serem lidas: elas passam por hash, uma via de mão única, com salt e algoritmos lentos de propósito, como bcrypt ou Argon2. No login, você compara os hashes.',
    scene: {
      code: { title: 'senhas', lines: ['! senha = "minhasenha123"                   # NUNCA em texto puro', '! md5("minhasenha123")                     # rápido demais, quebrável', 'hash = bcrypt("minhasenha123", custo=12)', '< $2b$12$Q9vR...kq2  (salt incluso)', 'bcrypt.verify(tentativa, hash)  -> true/false'] },
    },
  },
  {
    title: 'LGPD',
    narration:
      'Dados pessoais, como CPF, e-mail e endereço, têm regras de lei, como a LGPD. Colete só o necessário, mascare em logs, controle quem acessa e permita que o usuário peça a exclusão.',
    scene: {
      loop: 6000, cols: 4,
      cards: [
        { title: 'Minimizar', desc: 'Só o necessário.', color: 'green' },
        { title: 'Mascarar', desc: 'CPF ***.***.***-12 nos logs.', color: 'yellow' },
        { title: 'Controlar', desc: 'Acesso por papel e auditado.', color: 'blue' },
        { title: 'Excluir', desc: 'Direito do titular.', color: 'red' },
      ],
    },
  },
], [
  ch('Como armazenar senhas de usuários?', ['Hash com salt usando bcrypt ou Argon2', 'Criptografia AES reversível', 'Texto puro em tabela protegida', 'MD5 sem salt'], 'Hash lento e com salt.'),
  ty('Qual protocolo protege dados em trânsito (o cadeado do HTTPS)?', ['tls', 'ssl', 'tls/ssl'], 'TLS.'),
  ch('Onde guardar as chaves de criptografia?', ['Em um KMS / cofre de segredos', 'No código-fonte', 'Na mesma tabela dos dados', 'Em variável no front-end'], 'Separadas dos dados e com acesso controlado.'),
]);

const idps = lesson('segurança · identity providers', [
  {
    title: 'Não reinvente',
    narration:
      'Implementar login do zero é arriscado: recuperação de senha, autenticação em dois fatores, bloqueio por tentativas, login social. Identity providers prontos fazem tudo isso com segurança testada.',
    scene: {
      loop: 6000, cols: 3,
      cards: [
        { title: 'MFA', desc: 'Código no celular.', color: 'green' },
        { title: 'Login social', desc: 'Google, Apple, GitHub.', color: 'blue' },
        { title: 'Recuperação', desc: 'Reset de senha seguro.', color: 'yellow' },
        { title: 'SSO', desc: 'Um login, vários apps.', color: 'purple' },
        { title: 'Bloqueio', desc: 'Contra força bruta.', color: 'red' },
        { title: 'Auditoria', desc: 'Logs de acesso.', color: 'cyan' },
      ],
    },
  },
  {
    title: 'O fluxo',
    narration:
      'O fluxo padrão: seu app redireciona o usuário para a tela de login do provedor. Ele se autentica lá, o provedor devolve tokens para o seu app, e sua API só valida a assinatura desses tokens.',
    scene: {
      nodes: [U('u', 8, 50, 'usuário'), N('app', 35, 50, 'Seu app', { icon: 'server' }), N('idp', 70, 18, 'IdP', { icon: 'lock', color: 'pink', sub: 'tela de login' }), N('api', 70, 82, 'Sua API', { icon: 'server', color: 'blue', sub: 'valida JWT' })],
      links: [L('u', 'app'), L('app', 'idp', { dashed: true }), L('app', 'api')],
      loop: 3600,
      packets: [P('u', 'app', 0, 500), P('app', 'idp', 500, 1100, { color: 'pink', label: 'redirect' }), P('idp', 'app', 1500, 2100, { color: 'green', label: 'tokens' }), P('app', 'api', 2400, 3000, { color: 'blue', label: 'Bearer' })],
    },
  },
  {
    title: 'Opções',
    narration:
      'Keycloak é open source e você hospeda, com controle total. Amazon Cognito é gerenciado e integrado à AWS. Auth0 é um SaaS completo e fácil de começar. Todos falam OAuth 2 e OpenID Connect.',
    scene: {
      cols: 3, hi: -1,
      cards: [
        { title: 'Keycloak', desc: 'Open source, self-hosted. Controle total, você opera.', color: 'blue' },
        { title: 'Cognito', desc: 'Gerenciado na AWS. Barato em escala, integrado.', color: 'orange' },
        { title: 'Auth0', desc: 'SaaS completo, ótima experiência, custo por usuário.', color: 'pink' },
      ],
    },
  },
], [
  ch('Qual destes é open source e você mesmo hospeda?', ['Keycloak', 'Auth0', 'Cognito', 'Nenhum'], 'Keycloak.'),
  ch('No fluxo com IdP, o que a sua API faz com o token?', ['Valida a assinatura e lê as claims', 'Pede a senha do usuário de novo', 'Guarda a senha no banco', 'Ignora o token'], 'Confia no IdP pela assinatura.'),
  ty('Qual protocolo adiciona identidade (ID token) ao OAuth 2? (sigla)', ['oidc', 'openid connect', 'openid'], 'OpenID Connect (OIDC).'),
]);

export const sd08Lessons = [
  meta('authn-authz', 'Autenticação e Autorização', 'Identidade e permissões.', authnz),
  meta('protecao-dados', 'Proteção de Dados', 'Criptografia e dados sensíveis.', protecao),
  meta('idps', 'Keycloak, Cognito e Auth0', 'Serviços prontos de login.', idps),
];

export const sd08Challenge: Question[] = [
  ch('Usuário logado tenta apagar um post de outra pessoa sem permissão. Status correto?', ['403', '401', '404', '500'], 'Autenticado, mas não autorizado.'),
  ty('Algoritmo recomendado para hash de senhas (um deles):', ['bcrypt', 'argon2', 'argon2id', 'scrypt'], 'bcrypt, Argon2 ou scrypt.'),
  ch('Qual modelo atribui permissões a papéis e papéis a usuários?', ['RBAC', 'CAP', 'ACID', 'CQRS'], 'Role-Based Access Control.'),
  ch('Por que usar um IdP pronto?', ['Recursos de segurança testados (MFA, recuperação, SSO) sem reinventar', 'Porque é sempre grátis', 'Porque dispensa HTTPS', 'Porque elimina autorização'], 'Segurança é difícil de acertar sozinho.'),
];
