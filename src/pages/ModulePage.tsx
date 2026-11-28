import { motion } from 'framer-motion';
import type { Module } from '../data/types';
import { isChallengeUnlocked, isLessonDone, isLessonUnlocked, isModuleUnlocked, lessonsDone, useProgress } from '../lib/progress';
import { Icon } from '../viz/kit';

export function LessonIcon({ icon = 'inbox', dim }: { icon?: string; dim?: boolean }) {
  return (
    <div className={`lesson-icon ${dim ? 'dim' : ''}`}>
      <span className="li-back l" /><span className="li-back r" />
      <span className="li-front"><Icon name={icon} size={16} /></span>
    </div>
  );
}

export function ModulePage({ m }: { m: Module }) {
  const p = useProgress();
  if (!isModuleUnlocked(p, m)) {
    return (
      <div className="page narrow center">
        <Icon name="lock" size={40} />
        <h2>{m.code} está bloqueado</h2>
        <p className="dim">Conclua o desafio do módulo anterior para liberar este.</p>
        <a className="btn" href="#/">Voltar ao plano de voo</a>
      </div>
    );
  }
  const done = lessonsDone(p, m);
  const challengeOpen = isChallengeUnlocked(p, m);

  return (
    <div className="page narrow" style={{ ['--c' as string]: m.color }}>
      <a className="back mono" href="#/"><Icon name="back" size={14} /> plano de voo</a>
      <header className="module-hero">
        <div className="mono kicker" style={{ color: m.color }}>{m.code}</div>
        <h1>{m.title}</h1>
        <p className="dim">{m.tagline} · {done}/{m.lessons.length} aulas concluídas</p>
      </header>

      <ol className="lessons">
        {m.lessons.map((l, i) => {
          const unlocked = isLessonUnlocked(p, m, i);
          const ldone = isLessonDone(p, m, l.id);
          const available = unlocked && !!l.lesson;
          const current = available && !ldone;
          return (
            <motion.li key={l.id} className={`lesson-item ${ldone ? 'done' : ''} ${current ? 'current' : ''} ${!available ? 'locked' : ''}`}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <div className="lesson-rail"><span className="lesson-dot" /></div>
              <a className="lesson-link" href={available ? `#/m/${m.id}/l/${l.id}` : undefined} aria-disabled={!available}>
                <LessonIcon dim={!available} />
                <div>
                  <div className="lesson-title">{l.title} {ldone && <Icon name="check" size={14} style={{ color: 'var(--green)' }} />}</div>
                  <div className="lesson-desc">{l.desc}</div>
                  {!l.lesson && <div className="mono small dim">conteúdo em produção</div>}
                  {l.lesson && !unlocked && <div className="mono small dim"><Icon name="lock" size={11} /> conclua a aula anterior</div>}
                </div>
              </a>
            </motion.li>
          );
        })}
        {m.challenge && (
          <li className={`lesson-item challenge ${p.modules[m.id] ? 'done' : ''} ${!challengeOpen ? 'locked' : 'current'}`}>
            <div className="lesson-rail"><span className="lesson-dot" /></div>
            <a className="lesson-link" href={challengeOpen ? `#/m/${m.id}/desafio` : undefined} aria-disabled={!challengeOpen}>
              <LessonIcon icon="trophy" dim={!challengeOpen} />
              <div>
                <div className="lesson-title">Desafio do módulo {p.modules[m.id] && <Icon name="check" size={14} style={{ color: 'var(--green)' }} />}</div>
                <div className="lesson-desc">{m.challenge.length} questões misturando todas as aulas. Passou, libera o próximo módulo.</div>
              </div>
            </a>
          </li>
        )}
      </ol>
    </div>
  );
}
