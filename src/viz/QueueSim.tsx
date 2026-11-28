import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useEffect, useReducer, useRef, type ReactNode } from 'react';
import { Cylinder, Icon, Meter, Pill, Spark } from './kit';

/**
 * Simulação viva de uma fila: produtores, partições, consumidores, banco e DLQ.
 * Os números são ilustrativos, mas o comportamento (lag, gargalo, ociosidade) é real.
 */
export type SimConfig = {
  producers?: number;
  /** mensagens por segundo */
  rate: number;
  pattern?: 'steady' | 'burst';
  partitions?: number;
  consumers: number;
  /** tempo médio de processamento por mensagem (ms) */
  procMs: number;
  /** competing: todos leem de todas as partições. group: 1 consumidor por partição (estilo Kafka). */
  mode?: 'competing' | 'group';
  keyed?: boolean;
  keyCount?: number;
  hotKey?: string;
  hotShare?: number;
  poisonEvery?: number;
  failRate?: number;
  maxAttempts?: number;
  dlq?: boolean;
  /** escritas simultâneas que o banco aguenta sem degradar */
  db?: { capacity: number };
  /** capacidade da fila; acima disso o produtor recebe 429 */
  maxDepth?: number;
  autoscale?: { min: number; max: number; target: number };
  alarm?: boolean;
};

export const KEY_COLORS: Record<string, string> = {
  A: '#ff6a2b', B: '#9b7bff', C: '#38bdf8', D: '#22c55e', E: '#f5b83d', F: '#f472b6',
};
const KEYS = Object.keys(KEY_COLORS);

type Msg = { id: number; key: string; part: number; attempts: number; poison: boolean; born: number };
type Cons = { id: number; msg: Msg | null; work: number; total: number };

class Sim {
  cfg: SimConfig;
  t = 0; acc = 0; seq = 0; rr = 0; nextCons = 1; lastScale = 0;
  lanes: Msg[][] = [];
  cons: Cons[] = [];
  dlq: Msg[] = [];
  done = 0; dlqCount = 0; rejected = 0;
  lat: number[] = [];
  outTimes: number[] = [];
  inTimes: number[] = [];
  hist: number[] = [];
  lastEmit = -1e9; lastReject = -1e9; histAcc = 0;

  constructor(cfg: SimConfig) {
    this.cfg = cfg;
    this.apply(cfg);
  }

  apply(cfg: SimConfig) {
    this.cfg = cfg;
    const P = cfg.partitions ?? 1;
    while (this.lanes.length < P) this.lanes.push([]);
    if (this.lanes.length > P) {
      const extra = this.lanes.splice(P).flat();
      extra.forEach((m) => { m.part = m.part % P; this.lanes[m.part].push(m); });
    }
    if (cfg.autoscale) {
      const n = Math.min(cfg.autoscale.max, Math.max(cfg.autoscale.min, this.cons.length || cfg.consumers));
      this.setConsumers(n);
    } else this.setConsumers(cfg.consumers);
  }

  setConsumers(n: number) {
    while (this.cons.length < n) this.cons.push({ id: this.nextCons++, msg: null, work: 0, total: 0 });
    while (this.cons.length > n) {
      const c = this.cons.pop()!;
      if (c.msg) this.lanes[c.msg.part].unshift(c.msg);
    }
  }

  depth() { return this.lanes.reduce((a, l) => a + l.length, 0); }

  rate() {
    const c = this.cfg;
    if (c.pattern === 'burst') return this.t % 12000 < 4000 ? c.rate * 2.6 : c.rate * 0.45;
    return c.rate;
  }

  assigned(i: number): number[] {
    const P = this.lanes.length;
    const all = [...Array(P).keys()];
    if ((this.cfg.mode ?? 'competing') === 'competing') return all;
    const C = this.cons.length;
    return all.filter((p) => p % C === i);
  }

  produce() {
    const c = this.cfg;
    const P = this.lanes.length;
    let key = KEYS[Math.floor(Math.random() * (c.keyCount ?? 4))];
    if (c.hotKey && Math.random() < (c.hotShare ?? 0.5)) key = c.hotKey;
    const part = c.keyed ? KEYS.indexOf(key) % P : this.rr++ % P;
    if (c.maxDepth && this.depth() >= c.maxDepth) {
      this.rejected++;
      this.lastReject = this.t;
      return;
    }
    this.seq++;
    const poison = !!c.poisonEvery && this.seq % c.poisonEvery === 0;
    this.lanes[part].push({ id: this.seq, key, part, attempts: 0, poison, born: this.t });
    this.inTimes.push(this.t);
    this.lastEmit = this.t;
  }

  take(cs: Cons, i: number) {
    let best = -1;
    let len = 0;
    for (const p of this.assigned(i)) {
      if (this.lanes[p].length > len) { len = this.lanes[p].length; best = p; }
    }
    if (best < 0) return;
    cs.msg = this.lanes[best].shift()!;
    cs.work = 0;
    cs.total = this.cfg.procMs * (0.75 + Math.random() * 0.5);
  }

  finish(cs: Cons) {
    const m = cs.msg!;
    cs.msg = null;
    const c = this.cfg;
    const fail = m.poison || (!!c.failRate && Math.random() < c.failRate);
    if (fail) {
      m.attempts++;
      if (c.dlq && m.attempts >= (c.maxAttempts ?? 3)) {
        this.dlq.push(m);
        if (this.dlq.length > 10) this.dlq.shift();
        this.dlqCount++;
      } else {
        this.lanes[m.part].unshift(m);
      }
      return;
    }
    this.done++;
    this.lat.push(this.t - m.born);
    if (this.lat.length > 80) this.lat.shift();
    this.outTimes.push(this.t);
  }

  step(dt: number) {
    this.t += dt;
    const c = this.cfg;
    if (c.autoscale && this.t - this.lastScale > 1300) {
      this.lastScale = this.t;
      const per = this.depth() / Math.max(1, this.cons.length);
      if (per > c.autoscale.target && this.cons.length < c.autoscale.max) this.setConsumers(this.cons.length + 1);
      else if (this.depth() <= 1 && this.cons.length > c.autoscale.min) this.setConsumers(this.cons.length - 1);
    }
    this.acc += (this.rate() * dt) / 1000;
    while (this.acc >= 1) { this.acc--; this.produce(); }
    const busy = this.cons.filter((x) => x.msg).length;
    const factor = c.db ? Math.max(1, busy / c.db.capacity) : 1;
    this.cons.forEach((cs, i) => {
      if (cs.msg) {
        cs.work += dt / factor;
        if (cs.work >= cs.total) this.finish(cs);
      }
      if (!cs.msg) this.take(cs, i);
    });
    const cut = this.t - 3000;
    while (this.outTimes.length && this.outTimes[0] < cut) this.outTimes.shift();
    while (this.inTimes.length && this.inTimes[0] < cut) this.inTimes.shift();
    this.histAcc += dt;
    if (this.histAcc >= 400) {
      this.histAcc = 0;
      this.hist.push(this.depth());
      if (this.hist.length > 60) this.hist.shift();
    }
  }

  p99() {
    if (!this.lat.length) return 0;
    const s = [...this.lat].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.floor(s.length * 0.99))];
  }

  dbCpu() {
    if (!this.cfg.db) return 0;
    const busy = this.cons.filter((x) => x.msg).length;
    return Math.min(100, (busy / this.cfg.db.capacity) * 92 + Math.sin(this.t / 400) * 3);
  }
}

const VISIBLE = 12;

function Chip({ m, keyed, inSlot }: { m: Msg; keyed?: boolean; inSlot?: boolean }) {
  const bg = m.poison ? '#3b0c0c' : keyed ? KEY_COLORS[m.key] : 'var(--orange)';
  return (
    <motion.div
      layoutId={`m${m.id}`}
      className={`chip ${m.poison ? 'poison' : ''} ${m.attempts ? 'retry' : ''}`}
      style={{ background: bg }}
      initial={inSlot || m.attempts ? false : { opacity: 0, x: -30, scale: 0.4 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 34, scale: 0.3, transition: { duration: 0.35 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
    >
      {m.poison ? '!' : keyed ? m.key : ''}
      {m.attempts > 0 && <sup>{m.attempts}</sup>}
    </motion.div>
  );
}

export function QueueSim({ cfg, children }: { cfg: SimConfig; children?: ReactNode }) {
  const simRef = useRef<Sim>();
  if (!simRef.current) simRef.current = new Sim(cfg);
  const sim = simRef.current;
  const [, force] = useReducer((x: number) => x + 1, 0);
  const cfgKey = JSON.stringify(cfg);

  useEffect(() => { sim.apply(cfg); force(); }, [cfgKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      sim.step(Math.min(250, now - last));
      last = now;
      force();
    }, 100);
    return () => clearInterval(id);
  }, [sim]);

  const depth = sim.depth();
  const outRate = sim.outTimes.length / 3;
  const inRate = sim.inTimes.length / 3;
  const p99 = sim.p99();
  const cpu = sim.dbCpu();
  const group = (cfg.mode ?? 'competing') === 'group';
  const producers = cfg.producers ?? 1;
  const rejecting = sim.t - sim.lastReject < 400;
  const emitting = sim.t - sim.lastEmit < 160;
  const manyCons = sim.cons.length > 5;

  return (
    <div className="sim">
      <div className="sim-metrics">
        <Pill tone={depth > 20 ? 'red' : depth > 8 ? 'yellow' : 'green'} icon="inbox">na fila {depth}</Pill>
        <Pill tone="gray">entrada {inRate.toFixed(1)}/s</Pill>
        <Pill tone="gray">saída {outRate.toFixed(1)}/s</Pill>
        <Pill tone={p99 > 6000 ? 'red' : p99 > 2500 ? 'yellow' : 'green'}>p99 {Math.round(p99).toLocaleString('pt-BR')} ms</Pill>
        {cfg.maxDepth && <Pill tone={sim.rejected ? 'red' : 'gray'}>429 rejeitadas {sim.rejected}</Pill>}
        {cfg.dlq && <Pill tone={sim.dlqCount ? 'red' : 'gray'} icon="skull">DLQ {sim.dlqCount}</Pill>}
        {cfg.autoscale && <Pill tone="purple" icon="refresh">autoscaling · {sim.cons.length} consumidores</Pill>}
      </div>

      <LayoutGroup>
        <div className={`sim-grid ${cfg.db ? 'with-db' : ''}`}>
          <div className="sim-col">
            {Array.from({ length: producers }).map((_, i) => (
              <div key={i} className={`node small ${emitting ? 'active' : ''} ${rejecting ? 'danger' : ''}`} style={{ ['--c' as string]: rejecting ? 'var(--red)' : 'var(--orange)' }}>
                <div className="node-icon"><Icon name="send" size={15} /></div>
                <div className="node-label">Produtor</div>
                {rejecting && <div className="node-sub" style={{ color: 'var(--red)' }}>429</div>}
              </div>
            ))}
          </div>

          <div className="flow" />

          <div className="sim-col lanes">
            {sim.lanes.map((lane, p) => {
              const hot = lane.length > 10;
              return (
                <div key={p} className={`lane ${hot ? 'hot' : ''}`}>
                  <span className="lane-label mono">{sim.lanes.length > 1 ? `P${p}` : 'fila'}</span>
                  <div className="lane-track">
                    <AnimatePresence initial={false} mode="popLayout">
                      {lane.slice(0, VISIBLE).map((m) => <Chip key={m.id} m={m} keyed={cfg.keyed} />)}
                    </AnimatePresence>
                    {lane.length > VISIBLE && <span className="lane-more mono">+{lane.length - VISIBLE}</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flow" />

          <div className={`sim-col consumers ${manyCons ? 'two' : ''}`}>
            {sim.cons.map((c, i) => {
              const parts = sim.assigned(i);
              const idle = group && parts.length === 0;
              return (
                <div key={c.id} className={`consumer ${c.msg ? 'busy' : ''} ${idle ? 'idle' : ''}`}>
                  <div className="consumer-head">
                    <span className="mono">C{c.id}</span>
                    <span className="mono dim small">{idle ? 'ocioso' : group ? parts.map((p) => `P${p}`).join('·') : ''}</span>
                  </div>
                  <div className="consumer-slot">
                    <AnimatePresence mode="popLayout">
                      {c.msg && <Chip key={c.msg.id} m={c.msg} keyed={cfg.keyed} inSlot />}
                    </AnimatePresence>
                  </div>
                  <div className="consumer-bar"><div style={{ width: c.msg ? `${Math.min(100, (c.work / c.total) * 100)}%` : 0 }} /></div>
                </div>
              );
            })}
          </div>

          {cfg.db && (
            <>
              <div className="flow" />
              <div className="sim-col db-col">
                <Cylinder fill={cpu / 100} hot={cpu > 92} label="banco" w={72} />
                <Meter label="CPU do banco" value={cpu} />
              </div>
            </>
          )}
        </div>

        {cfg.dlq && (
          <div className={`dlq ${cfg.alarm && sim.dlqCount ? 'alarm' : ''}`}>
            <span className="lane-label mono"><Icon name="skull" size={14} /> DLQ</span>
            <div className="dlq-track">
              <AnimatePresence initial={false} mode="popLayout">
                {sim.dlq.map((m) => <Chip key={m.id} m={m} keyed={cfg.keyed} inSlot />)}
              </AnimatePresence>
            </div>
            {cfg.alarm && sim.dlqCount > 0 && <Pill tone="red" icon="bell">alarme: DLQ &gt; 0</Pill>}
          </div>
        )}
      </LayoutGroup>

      <div className="sim-spark">
        <span className="mono dim small">mensagens na fila ao longo do tempo</span>
        <Spark data={sim.hist} color={depth > 20 ? 'var(--red)' : 'var(--orange)'} />
      </div>
      {children}
    </div>
  );
}
