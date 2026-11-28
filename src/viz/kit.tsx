import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';

const PATHS: Record<string, ReactNode> = {
  inbox: (<><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" /></>),
  server: (<><rect x="3" y="3" width="18" height="7" rx="2" /><rect x="3" y="14" width="18" height="7" rx="2" /><path d="M7 6.5h.01M7 17.5h.01" /></>),
  db: (<><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>),
  cpu: (<><rect x="5" y="5" width="14" height="14" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" /></>),
  play: <path d="M7 4v16l13-8z" fill="currentColor" stroke="none" />,
  pause: (<><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" /></>),
  volume: (<><path d="M11 5 6 9H2v6h4l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></>),
  mute: (<><path d="M11 5 6 9H2v6h4l5 4z" /><path d="m22 9-6 6M16 9l6 6" /></>),
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  back: <path d="M19 12H5M12 19l-7-7 7-7" />,
  check: <path d="M20 6 9 17l-5-5" />,
  lock: (<><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>),
  x: <path d="M18 6 6 18M6 6l12 12" />,
  sliders: (<><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>),
  mail: (<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>),
  zap: <path d="M13 2 3 14h9l-1 8 10-12h-9z" />,
  pin: (<><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>),
  alert: (<><path d="M12 3 2 21h20z" /><path d="M12 10v5M12 18h.01" /></>),
  film: (<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4" /></>),
  trophy: <path d="M6 9H4a2 2 0 0 1 0-4h2M18 9h2a2 2 0 0 0 0-4h-2M6 3h12v6a6 6 0 0 1-12 0zM12 15v4M8 21h8" />,
  terminal: <path d="m4 17 6-6-6-6M12 19h8" />,
  send: <path d="m22 2-7 20-4-9-9-4zM22 2 11 13" />,
  layers: (<><path d="m12 2 10 5-10 5L2 7z" /><path d="m2 17 10 5 10-5M2 12l10 5 10-5" /></>),
  skull: (<><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><path d="M8 20v2h8v-2M12.5 17l-.5-1-.5 1zM16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20" /></>),
  bell: (<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>),
  bulb: (<><path d="M9 18h6M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z" /></>),
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  grid: (<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>),
  refresh: (<><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M8 16H3v5" /></>),
};

export function Icon({ name, size = 20, style }: { name: keyof typeof PATHS | string; size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden>
      {PATHS[name]}
    </svg>
  );
}

export function NodeBox({ icon, label, sub, color = 'var(--orange)', active, dim, danger, children, style }: {
  icon?: string; label: string; sub?: ReactNode; color?: string; active?: boolean; dim?: boolean; danger?: boolean;
  children?: ReactNode; style?: CSSProperties;
}) {
  return (
    <div className={`node ${active ? 'active' : ''} ${dim ? 'dim' : ''} ${danger ? 'danger' : ''}`}
      style={{ '--c': danger ? 'var(--red)' : color, ...style } as CSSProperties}>
      {icon && <div className="node-icon"><Icon name={icon} size={18} /></div>}
      <div className="node-label">{label}</div>
      {sub && <div className="node-sub">{sub}</div>}
      {children}
    </div>
  );
}

export function Cylinder({ fill = 0.5, color = '#3b82f6', label, hot, w = 84 }: {
  fill?: number; color?: string; label?: string; hot?: boolean; w?: number;
}) {
  const id = useId().replace(/:/g, '');
  const h = w * 1.2;
  const rx = w / 2 - 2;
  const ry = w * 0.14;
  const top = ry + 2;
  const bottom = h - ry - 2;
  const level = bottom - (bottom - top) * Math.min(1, Math.max(0, fill));
  const c = hot ? '#ef4444' : color;
  return (
    <div className={`cyl ${hot ? 'shake' : ''}`}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <clipPath id={`c${id}`}>
            <path d={`M2 ${top} V${bottom} A${rx} ${ry} 0 0 0 ${w - 2} ${bottom} V${top} Z`} />
          </clipPath>
        </defs>
        <path d={`M2 ${top} V${bottom} A${rx} ${ry} 0 0 0 ${w - 2} ${bottom} V${top}`} className="cyl-bg" />
        <path d={`M2 ${top} V${bottom} A${rx} ${ry} 0 0 0 ${w - 2} ${bottom} V${top}`} fill={`${c}1f`} stroke={c} strokeWidth={2} />
        <g clipPath={`url(#c${id})`}>
          <rect x={0} y={level} width={w} height={h} fill={`${c}55`} style={{ transition: 'y .5s ease' }} />
          <ellipse cx={w / 2} cy={level} rx={rx} ry={ry} fill={`${c}88`} style={{ transition: 'cy .5s ease' }} />
        </g>
        <ellipse cx={w / 2} cy={top} rx={rx} ry={ry} className="cyl-bg" stroke={c} strokeWidth={2} />
      </svg>
      {label && <div className="cyl-label" style={{ color: c }}>{label}</div>}
    </div>
  );
}

export function Meter({ label, value, color = 'var(--blue)', suffix = '%' }: { label: string; value: number; color?: string; suffix?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const c = v >= 90 ? 'var(--red)' : v >= 70 ? 'var(--yellow)' : color;
  return (
    <div className="meter">
      <div className="meter-head"><span>{label}</span><span className="mono">{Math.round(v)}{suffix}</span></div>
      <div className="meter-track"><div className="meter-fill" style={{ width: `${v}%`, background: c }} /></div>
    </div>
  );
}

export function Pill({ children, tone = 'green', icon }: { children: ReactNode; tone?: 'green' | 'red' | 'yellow' | 'blue' | 'purple' | 'gray'; icon?: string }) {
  return <span className={`pill pill-${tone}`}>{icon && <Icon name={icon} size={13} />}{children}</span>;
}

export function Spark({ data, color = 'var(--orange)', height = 54 }: { data: number[]; color?: string; height?: number }) {
  const w = 300;
  const max = Math.max(5, ...data);
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * w},${height - 4 - (v / max) * (height - 10)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="spark" style={{ height }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

/** Tempo (ms) dentro de um loop de `duration`, para animações roteirizadas. */
export function useLoop(duration: number) {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf = 0;
    const s = performance.now();
    const f = (n: number) => {
      setT((n - s) % duration);
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [duration]);
  return t;
}

export const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

/** Trilho horizontal com um pacote que viaja (x de 0 a 1). */
export function Track({ x, show = true, color = 'var(--orange)', label, reverse }: {
  x: number; show?: boolean; color?: string; label?: ReactNode; reverse?: boolean;
}) {
  return (
    <div className={`track ${reverse ? 'rev' : ''}`}>
      <div className="track-line" />
      {show && (
        <div className="packet" style={{ left: `${ease(x) * 100}%`, background: color, boxShadow: `0 0 14px ${color}` }}>
          {label && <span className="packet-label" style={{ color }}>{label}</span>}
        </div>
      )}
    </div>
  );
}

export function Callout({ children, tone = 'orange' }: { children: ReactNode; tone?: string }) {
  return <div className={`callout callout-${tone}`}>{children}</div>;
}
