import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Quiz } from '../components/Quiz';
import { StageFrame } from '../components/StageFrame';
import type { Module } from '../data/types';
import { isLessonDone, isLessonUnlocked, useProgress } from '../lib/progress';
import { narrate, splitSentences, stopSpeech } from '../lib/speech';
import { completeLesson, settingsStore } from '../lib/store';
import { Icon } from '../viz/kit';

export function LessonPage({ m, lessonId }: { m: Module; lessonId: string }) {
  const p = useProgress();
  const idx = m.lessons.findIndex((l) => l.id === lessonId);
  const meta = m.lessons[idx];
  const lesson = meta?.lesson;

  if (!meta || !lesson) {
    return <div className="page narrow center"><h2>Aula não encontrada</h2><a className="btn" href={`#/m/${m.id}`}>Voltar</a></div>;
  }
  if (!isLessonUnlocked(p, m, idx)) {
    const prev = m.lessons[idx - 1];
    return (
      <div className="page narrow center">
        <Icon name="lock" size={40} />
        <h2>Aula bloqueada</h2>
        <p className="dim">Conclua os exercícios de <b>{prev?.title}</b> para liberar esta aula.</p>
        <a className="btn primary" href={`#/m/${m.id}/l/${prev?.id}`}>Ir para {prev?.title}</a>
      </div>
    );
  }
  return <Player key={lessonId} m={m} idx={idx} />;
}

function Player({ m, idx }: { m: Module; idx: number }) {
  const meta = m.lessons[idx];
  const lesson = meta.lesson!;
  const p = useProgress();
  const settings = settingsStore.use();
  const already = isLessonDone(p, m, meta.id);

  const [step, setStep] = useState(0);
  const [maxSeen, setMaxSeen] = useState(already ? lesson.steps.length - 1 : 0);
  const [playing, setPlaying] = useState(false);
  const [sentence, setSentence] = useState(-1);
  const [phase, setPhase] = useState<'learn' | 'quiz' | 'done'>('learn');
  const resumeRef = useRef(0);
  const sentenceRef = useRef(-1);

  const sentences = useMemo(() => splitSentences(lesson.steps[step].narration), [lesson, step]);
  const last = lesson.steps.length - 1;
  const canQuiz = maxSeen >= last;

  useEffect(() => setMaxSeen((x) => Math.max(x, step)), [step]);
  useEffect(() => () => stopSpeech(), []);

  useEffect(() => {
    if (!playing || phase !== 'learn') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = Math.min(resumeRef.current, sentences.length - 1);
    resumeRef.current = 0;
    const ctl = narrate(sentences, start, settings, (i) => { setSentence(i); sentenceRef.current = i; }, () => {
      if (step < last) timer = setTimeout(() => { setStep((s) => s + 1); setSentence(-1); }, 900);
      else { setPlaying(false); setSentence(-1); }
    });
    return () => { ctl.cancel(); clearTimeout(timer); };
  }, [playing, step, phase, settings.audio, settings.rate, settings.voice]); // eslint-disable-line react-hooks/exhaustive-deps

  const goStep = (i: number) => {
    resumeRef.current = 0;
    sentenceRef.current = -1;
    setSentence(-1);
    setStep(Math.max(0, Math.min(last, i)));
  };
  const toggle = () => {
    if (playing) { resumeRef.current = Math.max(0, sentenceRef.current); setPlaying(false); }
    else setPlaying(true);
  };

  useEffect(() => {
    if (phase !== 'learn') return;
    const f = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      if (e.key === 'ArrowRight') goStep(step + 1);
      if (e.key === 'ArrowLeft') goStep(step - 1);
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  });

  const startQuiz = () => { setPlaying(false); stopSpeech(); setPhase('quiz'); };
  const finish = () => { completeLesson(m.id, meta.id); setPhase('done'); };
  const nextLesson = m.lessons[idx + 1];
  const Stage = lesson.Stage;

  return (
    <div className="page lesson-page" style={{ ['--c' as string]: m.color }}>
      <a className="back mono" href={`#/m/${m.id}`}><Icon name="back" size={14} /> {m.code} · {m.title}</a>
      <header className="lesson-hero">
        <div className="mono kicker" style={{ color: m.color }}>aula {idx + 1} de {m.lessons.length}</div>
        <h1>{meta.title}</h1>
        <p className="dim">{meta.desc}</p>
      </header>

      {phase === 'learn' && (
        <>
          <StageFrame label={lesson.panelLabel} steps={lesson.steps.map((s) => s.title)} current={step} onPick={goStep} color={m.color}>
            <Stage step={step} />
          </StageFrame>

          <div className="caption">
            <div className="caption-head mono">
              <span style={{ color: m.color }}>{String(step + 1).padStart(2, '0')}</span> · {lesson.steps[step].title}
              {!settings.audio && <span className="pill pill-gray"><Icon name="mute" size={12} /> só texto</span>}
            </div>
            <p className="caption-text">
              {sentences.map((s, i) => (
                <span key={i} className={playing && sentence >= 0 ? (i === sentence ? 'sp-now' : i < sentence ? 'sp-past' : 'sp-next') : ''}>{s} </span>
              ))}
            </p>
          </div>

          <div className="controls">
            <button className="icon-btn" onClick={() => goStep(step - 1)} disabled={step === 0} aria-label="Etapa anterior"><Icon name="left" /></button>
            <button className="play-btn" onClick={toggle} aria-label={playing ? 'Pausar' : 'Reproduzir'}>
              <Icon name={playing ? 'pause' : 'play'} size={22} />
            </button>
            <button className="icon-btn" onClick={() => goStep(step + 1)} disabled={step === last} aria-label="Próxima etapa"><Icon name="right" /></button>
            <span className="mono dim small">{step + 1}/{lesson.steps.length}</span>
            <div className="controls-spacer" />
            <button className={`chip-btn ${settings.audio ? 'on' : ''}`} onClick={() => settingsStore.set({ audio: !settings.audio })}
              title={settings.audio ? 'Desligar voz (modo texto)' : 'Ligar voz'}>
              <Icon name={settings.audio ? 'volume' : 'mute'} size={16} /> {settings.audio ? 'Voz' : 'Texto'}
            </button>
            <select className="speed" value={settings.rate} onChange={(e) => settingsStore.set({ rate: Number(e.target.value) })} aria-label="Velocidade">
              {[0.75, 1, 1.25, 1.5].map((r) => <option key={r} value={r}>{r}x</option>)}
            </select>
            <button className="btn primary" onClick={startQuiz} disabled={!canQuiz}
              title={canQuiz ? '' : 'Passe por todas as etapas para liberar os exercícios'}>
              Exercícios <Icon name="right" size={16} />
            </button>
          </div>
          {!canQuiz && <p className="small dim center-text">Passe por todas as etapas (play ou →) para liberar os exercícios.</p>}
        </>
      )}

      {phase === 'quiz' && (
        <>
          <button className="btn ghost" onClick={() => setPhase('learn')}><Icon name="left" size={14} /> rever a aula</button>
          <Quiz questions={lesson.quiz} onComplete={finish} color={m.color} context={lesson.steps.map((s) => s.narration)} />
        </>
      )}

      <AnimatePresence>
        {phase === 'done' && (
          <motion.div className="done-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="done-icon"><Icon name="check" size={34} /></div>
            <h2>Aula concluída!</h2>
            <p className="dim">{meta.title} está no seu histórico.</p>
            <div className="row-gap">
              <button className="btn ghost" onClick={() => { setPhase('learn'); goStep(0); }}>Rever</button>
              {nextLesson?.lesson ? (
                <a className="btn primary" href={`#/m/${m.id}/l/${nextLesson.id}`}>Próxima: {nextLesson.title} <Icon name="right" size={16} /></a>
              ) : m.challenge ? (
                <a className="btn primary" href={`#/m/${m.id}/desafio`}>Desafio do módulo <Icon name="trophy" size={16} /></a>
              ) : (
                <a className="btn primary" href={`#/m/${m.id}`}>Voltar ao módulo</a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
