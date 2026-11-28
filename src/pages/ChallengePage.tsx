import { motion } from 'framer-motion';
import { useState } from 'react';
import { Quiz } from '../components/Quiz';
import { MODULES } from '../data/modules';
import type { Module } from '../data/types';
import { isChallengeUnlocked, useProgress } from '../lib/progress';
import { completeModule } from '../lib/store';
import { Icon } from '../viz/kit';

export function ChallengePage({ m }: { m: Module }) {
  const p = useProgress();
  const [done, setDone] = useState(false);
  const next = MODULES[MODULES.indexOf(m) + 1];

  if (!m.challenge || !isChallengeUnlocked(p, m)) {
    return (
      <div className="page narrow center">
        <Icon name="lock" size={40} />
        <h2>Desafio bloqueado</h2>
        <p className="dim">Conclua todas as aulas de {m.code} primeiro.</p>
        <a className="btn" href={`#/m/${m.id}`}>Voltar ao módulo</a>
      </div>
    );
  }

  return (
    <div className="page narrow" style={{ ['--c' as string]: m.color }}>
      <a className="back mono" href={`#/m/${m.id}`}><Icon name="back" size={14} /> {m.code} · {m.title}</a>
      <header className="lesson-hero">
        <div className="mono kicker" style={{ color: m.color }}>desafio final</div>
        <h1>{m.title}</h1>
        <p className="dim">Acerte todas para liberar {next ? `${next.code} · ${next.title}` : 'o destino final'}.</p>
      </header>
      {!done ? (
        <Quiz questions={m.challenge} color={m.color} onComplete={() => { completeModule(m.id); setDone(true); }}
          context={m.lessons.flatMap((l) => l.lesson?.steps.map((s) => s.narration) ?? [])} />
      ) : (
        <motion.div className="done-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="done-icon"><Icon name="trophy" size={34} /></div>
          <h2>{m.code} concluído!</h2>
          <p className="dim">{next ? `${next.code} · ${next.title} foi liberado.` : 'Você completou o plano de voo!'}</p>
          <div className="row-gap">
            <a className="btn ghost" href="#/">Plano de voo</a>
            {next && <a className="btn primary" href={`#/m/${next.id}`}>Ir para {next.code} <Icon name="right" size={16} /></a>}
          </div>
        </motion.div>
      )}
    </div>
  );
}
