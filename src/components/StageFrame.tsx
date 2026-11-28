import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Icon } from '../viz/kit';

export function StageFrame({ label, steps, current, onPick, children, color }: {
  label: string; steps: string[]; current: number; onPick: (i: number) => void; children: ReactNode; color: string;
}) {
  return (
    <div className="stage" style={{ ['--c' as string]: color }}>
      <div className="stage-top">
        <span className="mono dim">{label}</span>
        <span className="pill pill-green mono"><Icon name="layers" size={13} /> etapa {current + 1}/{steps.length}</span>
      </div>
      <div className="stepper">
        {steps.map((s, i) => (
          <div key={i} className={`st ${i < current ? 'done' : i === current ? 'cur' : ''}`}>
            {i > 0 && <div className="st-line" />}
            <button className="st-dot" onClick={() => onPick(i)} aria-label={`Etapa ${i + 1}: ${s}`}>
              {i === current && (
                <motion.span className="st-pin" layoutId="pin"><Icon name="pin" size={18} /></motion.span>
              )}
              {i < current ? <Icon name="check" size={16} /> : <span className="mono">{i + 1}</span>}
            </button>
            <span className="st-label mono">{s}</span>
          </div>
        ))}
      </div>
      <div className="stage-body">
        {children}
      </div>
      <div className="stage-foot mono">latência e carga: valores ilustrativos</div>
    </div>
  );
}
