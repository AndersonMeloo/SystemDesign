import { Callout, Cylinder, Icon, Meter, NodeBox, Pill, Track, seg, useLoop } from './kit';

/* ------------------------------------------------------------------ */
/* Requisição síncrona x assíncrona                                    */
/* ------------------------------------------------------------------ */

export function RequestFlow({ mode }: { mode: 'sync' | 'async' }) {
  return mode === 'sync' ? <SyncFlow /> : <AsyncFlow />;
}

function SyncFlow() {
  const t = useLoop(6400);
  const toApi = seg(t, 0, 600);
  const toWorker = seg(t, 600, 1000);
  const work = seg(t, 1000, 3900);
  const back1 = seg(t, 3900, 4200);
  const back2 = seg(t, 4200, 4600);
  const elapsed = Math.min(t, 4600);
  const waiting = t < 4600;
  return (
    <div className="scene">
      <div className="scene-metric">
        <span className="mono dim">tempo de resposta</span>
        <span className={`big-num ${elapsed > 2000 ? 'red' : ''}`}>{(elapsed / 1000).toFixed(1)} s</span>
      </div>
      <div className="row-flow">
        <NodeBox icon="user" label="Usuário" sub={waiting ? <span className="blink">esperando…</span> : 'resposta!'} color="var(--blue)" active={!waiting} />
        <Track x={t < 4200 ? toApi : 1 - back2} show={t < 600 || (t > 4200 && t < 4600)} label={t > 4200 ? '200' : 'upload'} />
        <NodeBox icon="server" label="API" sub="bloqueada" color="var(--orange)" active={t > 600 && t < 4200} />
        <Track x={t < 3900 ? toWorker : 1 - back1} show={(t > 600 && t < 1000) || (t > 3900 && t < 4200)} />
        <NodeBox icon="film" label="Processa vídeo" sub={work > 0 && work < 1 ? `${Math.round(work * 100)}%` : work >= 1 ? 'pronto' : 'parado'} color="var(--purple)" active={work > 0 && work < 1}>
          <div className="mini-bar"><div style={{ width: `${work * 100}%` }} /></div>
        </NodeBox>
      </div>
      <Callout tone="red">Síncrono: o usuário espera o trabalho pesado inteiro terminar.</Callout>
    </div>
  );
}

function AsyncFlow() {
  const t = useLoop(6400);
  const toApi = seg(t, 0, 500);
  const toQueue = seg(t, 500, 900);
  const reply = seg(t, 600, 1000);
  const toWorker = seg(t, 1700, 2300);
  const work = seg(t, 2300, 5000);
  const elapsed = Math.min(t, 1000);
  const inQueue = t > 900 && t < 1700;
  return (
    <div className="scene">
      <div className="scene-metric">
        <span className="mono dim">tempo de resposta</span>
        <span className="big-num green">{Math.round(elapsed * 0.12)} ms</span>
      </div>
      <div className="row-flow">
        <NodeBox icon="user" label="Usuário" sub={t > 1000 ? '202 Accepted' : 'enviando'} color="var(--blue)" active={t > 1000} />
        <Track x={t < 600 ? toApi : 1 - reply} show={t < 1000} color={t > 600 ? 'var(--green)' : 'var(--orange)'} label={t > 600 ? '202' : undefined} />
        <NodeBox icon="server" label="API" sub="livre" color="var(--orange)" active={t < 1000} />
        <Track x={toQueue} show={t > 500 && t < 900} />
        <NodeBox icon="inbox" label="Fila" sub={inQueue ? '1 mensagem' : 'vazia'} color="var(--purple)" active={inQueue} />
        <Track x={toWorker} show={t > 1700 && t < 2300} color="var(--purple)" />
        <NodeBox icon="film" label="Worker" sub={work >= 1 ? 'vídeo pronto' : work > 0 ? `${Math.round(work * 100)}%` : 'aguardando'} color="var(--green)" active={work > 0 && work < 1}>
          <div className="mini-bar"><div style={{ width: `${work * 100}%` }} /></div>
        </NodeBox>
      </div>
      <Callout tone="green">Assíncrono: a API responde na hora e o worker processa no seu ritmo.</Callout>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Filas x Bancos                                                      */
/* ------------------------------------------------------------------ */

type RowState = 'done' | 'pending' | 'lock1' | 'lock2' | 'lock3' | 'race';
const W_COLORS = ['var(--orange)', 'var(--purple)', 'var(--cyan)'];

function JobsTable({ rows }: { rows: [number, RowState][] }) {
  return (
    <div className="jobs">
      <div className="jobs-head mono"><span>id</span><span>status</span></div>
      {rows.map(([id, s]) => {
        const lock = s.startsWith('lock') ? Number(s.slice(4)) - 1 : -1;
        return (
          <div key={id} className={`jobs-row ${s === 'race' ? 'race' : ''}`} style={lock >= 0 ? { borderColor: W_COLORS[lock] } : undefined}>
            <span className="mono">#{id}</span>
            <span className={`status st-${s === 'done' ? 'done' : s === 'pending' ? 'pending' : s === 'race' ? 'race' : 'proc'}`}>
              {lock >= 0 && <Icon name="lock" size={11} style={{ color: W_COLORS[lock] }} />}
              {s === 'done' ? 'done' : s === 'pending' ? 'pending' : s === 'race' ? '2 workers!' : `W${lock + 1}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function DbQueueStage({ step }: { step: number }) {
  if (step === 3) return <BrokerView />;
  if (step === 4) return <OutboxView />;
  return <PollingView mode={step === 0 ? 'poll' : step === 1 ? 'race' : 'skip'} />;
}

function PollingView({ mode }: { mode: 'poll' | 'race' | 'skip' }) {
  const t = useLoop(3000);
  const sql =
    mode === 'poll' ? "SELECT * FROM jobs WHERE status = 'pending' LIMIT 1;"
      : mode === 'race' ? "SELECT * FROM jobs WHERE status = 'pending' LIMIT 1;  -- sem lock"
        : "SELECT * FROM jobs WHERE status = 'pending'\n  LIMIT 1 FOR UPDATE SKIP LOCKED;";
  const rows: [number, RowState][] = [5, 6, 7, 8, 9, 10].map((id) => {
    if (mode === 'poll') return [id, id === 10 && t > 2500 ? 'lock3' : id === 10 ? 'pending' : 'done'];
    if (mode === 'race') return [id, id === 7 ? (t > 450 ? 'race' : 'pending') : 'done'];
    const w = id - 7;
    if (w >= 0 && w <= 2) return [id, t > 450 ? (`lock${w + 1}` as RowState) : 'pending'];
    return [id, 'done'];
  });
  const cpu = mode === 'poll' ? 52 + Math.sin(t / 250) * 9 : mode === 'race' ? 71 : 63 + Math.sin(t / 300) * 4;
  return (
    <div className="scene">
      <pre className="sql mono">{sql}</pre>
      <div className="poll-grid">
        <div className="poll-workers">
          {[0, 1, 2].map((i) => {
            const off = mode === 'poll' ? i * 1000 : 0;
            const local = (t - off + 3000) % 3000;
            const active = mode !== 'race' || i < 2;
            const out = seg(local, 0, 400);
            const back = seg(local, 400, 800);
            const result = mode === 'poll' ? (i === 2 ? '1 linha' : '0 linhas') : mode === 'race' ? '#7' : `#${7 + i}`;
            const raced = mode === 'race' && i < 2 && t > 900;
            return (
              <div key={i} className="poll-row">
                <NodeBox icon="cpu" label={`W${i + 1}`} color={W_COLORS[i]} active={active && local < 800} danger={raced}
                  sub={raced ? 'job #7' : !active ? 'parado' : undefined} />
                <Track x={local < 400 ? out : 1 - back} show={active && local < 800} color={W_COLORS[i]}
                  label={local > 400 ? result : 'SELECT'} />
              </div>
            );
          })}
        </div>
        <div className="poll-table">
          <div className="mono dim small">tabela jobs</div>
          <JobsTable rows={rows} />
          <Meter label="CPU do banco" value={cpu} />
        </div>
      </div>
      {mode === 'poll' && <Callout tone="yellow">Polling: a cada segundo cada worker pergunta "tem job?". Quase sempre a resposta é não.</Callout>}
      {mode === 'race' && t > 900 && <Callout tone="red">W1 e W2 pegaram o mesmo job #7: ele será processado duas vezes!</Callout>}
      {mode === 'race' && t <= 900 && <Callout tone="yellow">Dois workers consultam no mesmo instante…</Callout>}
      {mode === 'skip' && <Callout tone="green">SKIP LOCKED: cada worker trava uma linha diferente e pula as já travadas.</Callout>}
    </div>
  );
}

function BrokerView() {
  const t = useLoop(3000);
  return (
    <div className="scene">
      <pre className="sql mono">broker → push(msg) → worker → ack(msg)</pre>
      <div className="poll-grid">
        <div className="poll-workers">
          {[0, 1, 2].map((i) => {
            const local = (t - i * 1000 + 3000) % 3000;
            const out = seg(local, 0, 450);
            const ack = seg(local, 1500, 1900);
            return (
              <div key={i} className="poll-row rev">
                <Track x={local < 1500 ? 1 - out : ack} show={local < 450 || (local > 1500 && local < 1900)}
                  color={local > 1500 ? 'var(--green)' : 'var(--purple)'} label={local > 1500 ? 'ack' : 'push'} />
                <NodeBox icon="cpu" label={`W${i + 1}`} color={W_COLORS[i]} active={local > 450 && local < 1500}
                  sub={local > 450 && local < 1500 ? 'processando' : 'pronto'} />
              </div>
            );
          })}
        </div>
        <div className="poll-table">
          <NodeBox icon="inbox" label="Broker" sub="RabbitMQ · SQS · Kafka" color="var(--purple)" active />
          <div className="db-row">
            <Cylinder fill={0.15} label="banco" w={58} />
            <Meter label="CPU do banco" value={14 + Math.sin(t / 400) * 3} color="var(--green)" />
          </div>
        </div>
      </div>
      <Callout tone="green">Sem consultas vazias: o broker entrega e controla quem está processando cada mensagem.</Callout>
    </div>
  );
}

function OutboxView() {
  const t = useLoop(4200);
  const write = seg(t, 0, 600);
  const relay = seg(t, 1500, 2000);
  const publish = seg(t, 2100, 2600);
  const committed = t > 600;
  return (
    <div className="scene">
      <div className="row-flow">
        <NodeBox icon="server" label="Serviço" sub="cria pedido" color="var(--orange)" active={t < 600} />
        <Track x={write} show={t < 600} label="BEGIN" />
        <div className={`outbox-db ${committed ? 'on' : ''}`}>
          <div className="mono small dim">mesma transação</div>
          <div className="outbox-table"><span className="mono">pedidos</span><span className={`status ${committed ? 'st-done' : ''}`}>{committed ? '#981 ✓' : '—'}</span></div>
          <div className="outbox-table"><span className="mono">outbox</span><span className={`status ${committed && t < 2000 ? 'st-pending' : committed ? 'st-done' : ''}`}>{committed ? (t < 2000 ? 'evento' : 'enviado') : '—'}</span></div>
        </div>
        <Track x={relay} show={t > 1500 && t < 2000} color="var(--cyan)" />
        <NodeBox icon="refresh" label="Relay" sub="lê a outbox" color="var(--cyan)" active={t > 1500 && t < 2600} />
        <Track x={publish} show={t > 2100 && t < 2600} color="var(--purple)" />
        <NodeBox icon="inbox" label="Fila" sub={t > 2600 ? 'pedido.criado' : 'vazia'} color="var(--purple)" active={t > 2600} />
      </div>
      <Callout tone="purple">Outbox: grava o dado e o evento juntos no banco; um relay publica na fila depois.</Callout>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tipos de entrega                                                    */
/* ------------------------------------------------------------------ */

export function DeliveryStage({ step }: { step: number }) {
  if (step === 0) return <DeliveryOverview />;
  return <AckScenario mode={step === 1 ? 'most' : step === 2 ? 'least' : 'idem'} key={step} />;
}

function DeliveryOverview() {
  const t = useLoop(3000);
  const cards = [
    { k: 'at-most-once', d: 'Pode perder', s: 'no máximo 1 vez', c: 'var(--yellow)' },
    { k: 'at-least-once', d: 'Pode duplicar', s: 'pelo menos 1 vez', c: 'var(--blue)' },
    { k: 'exactly-once', d: 'Nem perde, nem duplica', s: 'exatamente 1 vez', c: 'var(--green)' },
  ];
  const hi = Math.floor(t / 1000);
  return (
    <div className="scene">
      <div className="delivery-cards">
        {cards.map((c, i) => (
          <div key={c.k} className={`dcard ${hi === i ? 'on' : ''}`} style={{ ['--c' as string]: c.c }}>
            <div className="dcard-n mono">0{i + 1}</div>
            <div className="dcard-k mono">{c.k}</div>
            <div className="dcard-d">{c.d}</div>
            <div className="dim small">{c.s}</div>
          </div>
        ))}
      </div>
      <Callout tone="blue">O que muda entre eles é <b>quando</b> o consumidor envia o ack.</Callout>
    </div>
  );
}

function AckScenario({ mode }: { mode: 'most' | 'least' | 'idem' }) {
  const t = useLoop(7400);
  const deliver = seg(t, 0, 700);
  let brokerHas = true;
  let crashed = false;
  let consumerMsg = '';
  let progress = 0;
  let emails = 0;
  let track1 = { x: 0, show: false, color: 'var(--orange)', label: 'msg #42' as string | undefined };
  let track2 = { x: 0, show: false };
  let verdict: { tone: string; text: string } | null = null;
  let idemHit = false;
  let idemStored = false;

  if (t < 700) track1 = { x: deliver, show: true, color: 'var(--orange)', label: 'msg #42' };

  if (mode === 'most') {
    if (t > 700 && t < 1100) track1 = { x: 1 - seg(t, 700, 1100), show: true, color: 'var(--green)', label: 'ack' };
    brokerHas = t < 1000;
    consumerMsg = t > 700 && t < 2600 ? 'processando' : '';
    progress = seg(t, 1100, 3600) * 1;
    if (t > 2600) { crashed = t < 4400; progress = 0.6; }
    if (t > 4400) verdict = { tone: 'red', text: 'Mensagem perdida: o ack já tinha sido enviado. E-mails enviados: 0' };
  } else {
    progress = seg(t, 700, 2000);
    if (t > 1800 && t < 2200) track2 = { x: seg(t, 1800, 2200), show: true };
    if (t > 2200) { emails = 1; idemStored = mode === 'idem'; }
    consumerMsg = t > 700 && t < 2300 ? 'processando' : '';
    if (t > 2300 && t < 3300) crashed = true;
    if (t > 3300 && t < 3900) track1 = { x: seg(t, 3300, 3900), show: true, color: 'var(--orange)', label: 'reentrega' };
    if (t > 3900) {
      consumerMsg = t < 5100 ? (mode === 'idem' ? 'verificando id' : 'processando de novo') : '';
      progress = mode === 'idem' ? seg(t, 3900, 4300) : seg(t, 3900, 4900);
      if (mode === 'idem' && t > 4300) idemHit = true;
      if (mode === 'least' && t > 4700 && t < 5100) track2 = { x: seg(t, 4700, 5100), show: true };
      if (mode === 'least' && t > 5100) emails = 2;
    }
    const ackStart = mode === 'idem' ? 4600 : 5400;
    if (t > ackStart && t < ackStart + 500) track1 = { x: 1 - seg(t, ackStart, ackStart + 500), show: true, color: 'var(--green)', label: 'ack' };
    brokerHas = t < ackStart + 500;
    if (crashed) progress = 1;
    if (mode === 'least' && t > 5100) verdict = { tone: 'red', text: 'Nada se perdeu, mas o e-mail foi enviado 2 vezes!' };
    if (mode === 'idem' && t > 4300) verdict = { tone: 'green', text: 'Duplicata ignorada: id #42 já processado. E-mails enviados: 1' };
  }

  return (
    <div className="scene">
      <div className="row-flow">
        <NodeBox icon="inbox" label="Broker" color="var(--purple)" active={brokerHas}
          sub={brokerHas ? (mode === 'most' ? 'msg #42' : t > 2300 && t < 3300 ? 'sem ack… timeout' : 'msg #42 (aguarda ack)') : 'vazio'} />
        <Track {...track1} />
        <NodeBox icon={crashed ? 'zap' : 'cpu'} label="Consumidor" danger={crashed} color="var(--orange)"
          active={!!consumerMsg} sub={crashed ? 'caiu!' : consumerMsg || 'livre'}>
          <div className="mini-bar"><div style={{ width: `${progress * 100}%` }} /></div>
        </NodeBox>
        <Track {...track2} color="var(--blue)" label={track2.show ? 'envia' : undefined} />
        <NodeBox icon="mail" label="E-mails enviados" color={emails > 1 ? 'var(--red)' : 'var(--blue)'} danger={emails > 1}
          sub={<span className="big-inline">{emails}</span>} active={emails > 0} />
      </div>
      {mode === 'idem' && (
        <div className="idem">
          <span className="mono dim small">processed_ids</span>
          <span className={`status ${idemStored ? 'st-done' : ''}`}>{idemStored ? '#42' : '—'}</span>
          {idemHit && <Pill tone="green" icon="check">#42 já existe → ignora</Pill>}
        </div>
      )}
      <div className="timeline-note mono small dim">
        {mode === 'most' ? 'recebe → ack → processa' : 'recebe → processa → ack'}
      </div>
      {verdict && <Callout tone={verdict.tone}>{verdict.text}</Callout>}
    </div>
  );
}
