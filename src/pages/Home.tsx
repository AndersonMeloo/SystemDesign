import { motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import { MODULES } from '../data/modules';
import { isLessonDone, isLessonUnlocked, isModuleUnlocked, lessonsDone, useProgress } from '../lib/progress';
import { Icon } from '../viz/kit';

export function Home() {
  const p = useProgress();
  const totalLessons = MODULES.reduce((a, m) => a + m.lessons.length, 0);
  const doneLessons = MODULES.reduce((a, m) => a + lessonsDone(p, m), 0);
  const doneModules = MODULES.filter((m) => p.modules[m.id]).length;
  const pct = Math.round((doneLessons / totalLessons) * 100);

  // próxima aula: a primeira liberada e ainda não concluída, na ordem dos módulos
  let next: { m: (typeof MODULES)[number]; idx: number } | undefined;
  for (const m of MODULES) {
    const idx = m.lessons.findIndex((l, i) => !isLessonDone(p, m, l.id) && isLessonUnlocked(p, m, i));
    if (idx >= 0) { next = { m, idx }; break; }
  }
  const pendingChallenge = !next ? MODULES.find((m) => m.challenge && !p.modules[m.id]) : undefined;

  return (
    <div className="page wide">
      <header className="hero">
        <div>
          <div className="mono dim kicker">System Design · plano de estudo</div>
          <h1 className="hero-title">Plano de voo</h1>
          <p className="hero-sub">17 módulos com aulas animadas, narração em voz e exercícios. Você só avança acertando.</p>
          <div className="stats">
            <div className="stat"><div className="stat-num">{doneLessons}<small>/{totalLessons}</small></div><div className="stat-label">aulas concluídas</div></div>
            <div className="stat"><div className="stat-num">{doneModules}<small>/{MODULES.length}</small></div><div className="stat-label">módulos concluídos</div></div>
            <div className="stat"><div className="stat-num">{pct}<small>%</small></div><div className="stat-label">do plano</div></div>
          </div>
        </div>

        {next ? (
          <div className="continue" style={{ '--c': next.m.color } as CSSProperties}>
            <div className="continue-kicker mono"><Icon name="play" size={12} /> {doneLessons ? 'continuar de onde parou' : 'comece por aqui'}</div>
            <div className="continue-title">{next.m.lessons[next.idx].title}</div>
            <div className="continue-sub">{next.m.code} · {next.m.title} · aula {next.idx + 1} de {next.m.lessons.length}</div>
            <div className="overall">
              <div className="meter-track big"><div className="meter-fill" style={{ width: `${pct}%` }} /></div>
              <span className="mono small dim">{pct}%</span>
            </div>
            <a className="btn primary" href={`#/m/${next.m.id}/l/${next.m.lessons[next.idx].id}`}>
              {doneLessons ? 'Continuar' : 'Começar'} <Icon name="right" size={16} />
            </a>
          </div>
        ) : pendingChallenge ? (
          <div className="continue" style={{ '--c': pendingChallenge.color } as CSSProperties}>
            <div className="continue-kicker mono"><Icon name="trophy" size={12} /> desafio pendente</div>
            <div className="continue-title">Desafio do {pendingChallenge.code}</div>
            <div className="continue-sub">{pendingChallenge.title}</div>
            <a className="btn primary" href={`#/m/${pendingChallenge.id}/desafio`}>Fazer o desafio <Icon name="right" size={16} /></a>
          </div>
        ) : (
          <div className="continue">
            <div className="continue-kicker mono"><Icon name="trophy" size={12} /> plano concluído</div>
            <div className="continue-title">Você completou os 17 módulos!</div>
          </div>
        )}
      </header>

      <div className="section-head">
        <h2>Módulos</h2>
        <span className="mono small dim"><Icon name="grid" size={12} /> {MODULES.length} módulos · {totalLessons} aulas</span>
      </div>

      <ul className="mgrid">
        {MODULES.map((m, i) => {
          const unlocked = isModuleUnlocked(p, m);
          const done = !!p.modules[m.id];
          const isCurrent = next?.m.id === m.id;
          const n = lessonsDone(p, m);
          const status = done ? 'Concluído' : !unlocked ? 'Bloqueado' : isCurrent ? 'Atual' : 'Disponível';
          const nextIdx = m.lessons.findIndex((l) => !isLessonDone(p, m, l.id));
          const body = (
            <>
              <div className="mcard-top">
                <span className="module-code mono">{m.code}</span>
                <span className={`badge badge-${status.toLowerCase()}`}>
                  {done && <Icon name="check" size={10} />} {status}
                </span>
              </div>
              <div className="mcard-title">{m.title}</div>
              <div className="mcard-tag">{m.tagline}</div>
              <div className="mcard-foot">
                <div className="ldots" aria-label={`${n} de ${m.lessons.length} aulas concluídas`}>
                  {m.lessons.map((l, k) => (
                    <span key={l.id} className={`ldot ${isLessonDone(p, m, l.id) ? 'done' : k === nextIdx && unlocked ? 'next' : ''}`} />
                  ))}
                </div>
                <div className="mcard-meta mono">
                  <span>{n}/{m.lessons.length} aulas{m.challenge ? ' · desafio' : ''}</span>
                  {unlocked ? (
                    <span className="go">{done ? 'Rever' : n ? 'Continuar' : 'Abrir'} <Icon name="right" size={14} /></span>
                  ) : (
                    <Icon name="lock" size={14} />
                  )}
                </div>
              </div>
            </>
          );
          return (
            <motion.li key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.4) }}>
              {unlocked ? (
                <a className={`mcard ${isCurrent ? 'current' : ''}`} href={`#/m/${m.id}`} style={{ '--c': m.color } as CSSProperties}>{body}</a>
              ) : (
                <div className="mcard locked" style={{ '--c': m.color } as CSSProperties}>{body}</div>
              )}
            </motion.li>
          );
        })}
        <li style={{ gridColumn: '1 / -1' }}>
          <div className="mcard final">
            <div className="final-icon"><Icon name="trophy" size={22} /></div>
            <div>
              <div className="mcard-title">Destino final</div>
              <div className="mcard-tag">{doneModules === MODULES.length ? 'Concluído! Todos os módulos feitos.' : `Conclua os desafios dos ${MODULES.length} módulos · faltam ${MODULES.length - doneModules}`}</div>
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
}
