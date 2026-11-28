import { AnimatePresence, motion, type MotionStyle } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Callout, Cylinder, Icon, Meter, Pill, ease, useLoop } from './kit';

/**
 * Motor de cenas declarativo: cada etapa de uma aula descreve nós, ligações,
 * pacotes animados, cards, código e métricas. Nós com o mesmo id se movem
 * suavemente entre etapas.
 */

export type Tone = 'green' | 'red' | 'yellow' | 'blue' | 'purple' | 'gray';

export type FNode = {
  id: string;
  x: number; // 0-100 (%)
  y: number; // 0-100 (%)
  label: string;
  kind?: 'box' | 'db' | 'user' | 'chip' | 'text';
  icon?: string;
  sub?: string;
  color?: string;
  fill?: number;
  hot?: boolean;
  dim?: boolean;
  on?: boolean;
  danger?: boolean;
  w?: number;
};

export type FLink = { a: string; b: string; color?: string; label?: string; dashed?: boolean; dim?: boolean; cut?: boolean };
export type FPacket = { a: string; b: string; t: [number, number]; color?: string; label?: string };
export type Card = { title: string; desc?: string; tag?: string; color?: string; icon?: string; dim?: boolean };

export type SceneSpec = {
  h?: number;
  loop?: number;
  big?: { label: string; value: string; tone?: 'red' | 'green' };
  pills?: { text: string; tone?: Tone; icon?: string }[];
  nodes?: FNode[];
  links?: FLink[];
  packets?: FPacket[];
  cards?: Card[];
  /** destaca um card fixo; sem `hi`, os cards se revezam no destaque */
  hi?: number;
  cols?: number;
  code?: { title?: string; lines: string[] };
  meters?: { label: string; value: number; suffix?: string }[];
  callout?: [string, string];
};

const COLORS: Record<string, string> = {
  orange: 'var(--orange)', purple: 'var(--purple)', blue: 'var(--blue)', cyan: 'var(--cyan)',
  green: 'var(--green)', yellow: 'var(--yellow)', red: 'var(--red)', pink: 'var(--pink)', gray: '#6b7385',
};
const HEX: Record<string, string> = {
  orange: '#ff6a2b', purple: '#9b7bff', blue: '#3b82f6', cyan: '#38bdf8',
  green: '#22c55e', yellow: '#f5b83d', red: '#ef4444', pink: '#f472b6', gray: '#6b7385',
};
export function col(c: string): string;
export function col(c?: string): string | undefined;
export function col(c?: string) { return c ? COLORS[c] ?? c : undefined; }

export function Scene({ spec }: { spec: SceneSpec }) {
  const loop = spec.loop ?? 3000;
  const t = useLoop(loop);
  const cards = spec.cards ?? [];
  const hi = spec.hi ?? (cards.length ? Math.floor(t / (loop / cards.length)) % cards.length : -1);

  return (
    <div className="scene">
      {spec.big && (
        <div className="scene-metric">
          <span className="mono dim">{spec.big.label}</span>
          <span className={`big-num ${spec.big.tone ?? ''}`}>{spec.big.value}</span>
        </div>
      )}
      {spec.pills && (
        <div className="sim-metrics">
          {spec.pills.map((p, i) => <Pill key={i} tone={p.tone ?? 'gray'} icon={p.icon}>{p.text}</Pill>)}
        </div>
      )}
      {spec.nodes && <Diagram spec={spec} t={t} />}
      {cards.length > 0 && (
        <div className="scards" style={{ gridTemplateColumns: `repeat(${spec.cols ?? Math.min(cards.length, 4)}, minmax(0, 1fr))` }}>
          {cards.map((c, i) => (
            <motion.div key={c.title} layout className={`scard ${hi === i ? 'on' : ''} ${c.dim ? 'dim' : ''}`}
              style={{ '--c': col(c.color) } as unknown as MotionStyle}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: c.dim ? 0.4 : 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              {c.tag && <div className="scard-tag mono">{c.tag}</div>}
              {c.icon && <div className="node-icon"><Icon name={c.icon} size={18} /></div>}
              <div className="scard-title">{c.title}</div>
              {c.desc && <div className="scard-desc">{c.desc}</div>}
            </motion.div>
          ))}
        </div>
      )}
      {spec.code && <Code key={spec.code.lines.join('\n')} title={spec.code.title} lines={spec.code.lines} />}
      {spec.meters && (
        <div className="smeters">
          {spec.meters.map((m) => <Meter key={m.label} label={m.label} value={m.value} suffix={m.suffix} />)}
        </div>
      )}
      {spec.callout && <Callout tone={spec.callout[0]}>{spec.callout[1]}</Callout>}
    </div>
  );
}

function Diagram({ spec, t }: { spec: SceneSpec; t: number }) {
  const nodes = spec.nodes ?? [];
  const byId: Record<string, FNode> = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <div className="diagram" style={{ height: spec.h ?? 290 }}>
      <svg className="diagram-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {(spec.links ?? []).map((l, i) => {
          const a = byId[l.a];
          const b = byId[l.b];
          if (!a || !b) return null;
          return (
            <line key={`${l.a}-${l.b}-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={l.cut ? 'var(--red)' : col(l.color ?? 'gray')} strokeOpacity={l.dim ? 0.18 : 0.7}
              strokeWidth={l.cut ? 2 : 1.5} vectorEffect="non-scaling-stroke"
              strokeDasharray={l.dashed || l.cut ? '6 6' : undefined} className={l.dashed ? 'flowline' : ''} />
          );
        })}
      </svg>
      {(spec.links ?? []).map((l, i) => {
        const a = byId[l.a];
        const b = byId[l.b];
        if (!a || !b || (!l.label && !l.cut)) return null;
        return (
          <span key={`lbl${i}`} className={`link-label mono ${l.cut ? 'cut' : ''}`}
            style={{ left: `${(a.x + b.x) / 2}%`, top: `${(a.y + b.y) / 2}%` }}>
            {l.cut ? <Icon name="x" size={14} /> : l.label}
          </span>
        );
      })}
      {(spec.packets ?? []).map((p, i) => {
        const a = byId[p.a];
        const b = byId[p.b];
        if (!a || !b || t < p.t[0] || t > p.t[1]) return null;
        const k = ease((t - p.t[0]) / (p.t[1] - p.t[0]));
        const c = col(p.color ?? 'orange');
        return (
          <div key={`p${i}`} className="spacket" style={{ left: `${a.x + (b.x - a.x) * k}%`, top: `${a.y + (b.y - a.y) * k}%`, background: c, boxShadow: `0 0 14px ${c}` }}>
            {p.label && <span className="packet-label" style={{ color: c }}>{p.label}</span>}
          </div>
        );
      })}
      <AnimatePresence>
        {nodes.map((n) => (
          <motion.div key={n.id} className="snode"
            style={{ x: '-50%', y: '-50%', '--c': col(n.color) } as unknown as MotionStyle}
            initial={{ opacity: 0, scale: 0.7, left: `${n.x}%`, top: `${n.y}%` }}
            animate={{ opacity: n.dim ? 0.35 : 1, scale: 1, left: `${n.x}%`, top: `${n.y}%` }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ type: 'spring', stiffness: 140, damping: 22 }}>
            <SNode n={n} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function SNode({ n }: { n: FNode }) {
  const kind = n.kind ?? 'box';
  if (kind === 'db') {
    return (
      <div className="snode-db">
        <Cylinder fill={n.fill ?? 0.45} color={HEX[n.color ?? 'blue'] ?? n.color} hot={n.hot || n.danger} label={n.label} w={n.w ?? 58} />
        {n.sub && <div className="node-sub">{n.sub}</div>}
      </div>
    );
  }
  if (kind === 'user') {
    return (
      <div className={`snode-user ${n.on ? 'on' : ''} ${n.danger ? 'danger' : ''}`}>
        <div className="user-circle"><Icon name={n.icon ?? 'user'} size={18} /></div>
        {n.label && <div className="node-sub">{n.label}</div>}
      </div>
    );
  }
  if (kind === 'chip') {
    return <div className={`schip ${n.on ? 'on' : ''} ${n.danger ? 'danger' : ''}`}>{n.label}{n.sub && <small>{n.sub}</small>}</div>;
  }
  if (kind === 'text') {
    return <div className="stext mono">{n.label}{n.sub && <div className="node-sub">{n.sub}</div>}</div>;
  }
  return (
    <div className={`node ${n.on ? 'active' : ''} ${n.danger ? 'danger' : ''}`} style={n.w ? { minWidth: n.w } : undefined}>
      {n.icon && <div className="node-icon"><Icon name={n.icon} size={17} /></div>}
      <div className="node-label">{n.label}</div>
      {n.sub && <div className="node-sub">{n.sub}</div>}
    </div>
  );
}

function lineClass(l: string) {
  const s = l.trimStart();
  if (s.startsWith('#') || s.startsWith('//') || s.startsWith('--')) return 'c-com';
  if (s.startsWith('>')) return 'c-req';
  if (s.startsWith('<')) return 'c-res';
  if (s.startsWith('!')) return 'c-err';
  if (s.startsWith('$')) return 'c-cmd';
  return '';
}

function Code({ title, lines }: { title?: string; lines: string[] }) {
  const [shown, setShown] = useState(1);
  useEffect(() => {
    const id = setInterval(() => setShown((s) => (s >= lines.length ? s : s + 1)), 380);
    return () => clearInterval(id);
  }, [lines.length]);
  return (
    <div className="scode">
      <div className="terminal-bar"><i /><i /><i /><span className="mono dim small">{title ?? 'terminal'}</span></div>
      <pre className="mono">
        {lines.slice(0, shown).map((l, i) => (
          <motion.div key={i} className={lineClass(l)} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>{l || ' '}</motion.div>
        ))}
        {shown < lines.length && <span className="caret">▍</span>}
      </pre>
    </div>
  );
}
