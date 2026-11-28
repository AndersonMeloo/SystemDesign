import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Question } from '../data/types';
import { lessonHint } from '../lib/hint';
import { narrate, sfx } from '../lib/speech';
import { settingsStore } from '../lib/store';
import { Icon } from '../viz/kit';

const MAX_HELP = 3;
const ERRORS_TO_REVEAL = 3;

const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[`"]/g, '').replace(/\s+/g, ' ').trim();

function shuffle(n: number) {
  const a = [...Array(n).keys()];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Máscara da resposta: nível 1 só o formato, 2 primeira letra, 3 letras alternadas. */
function maskAnswer(answer: string, level: number) {
  return answer
    .split(' ')
    .map((word) =>
      [...word]
        .map((ch, i) => {
          if (!/[\p{L}\p{N}]/u.test(ch)) return ch;
          if (level >= 3 && i % 2 === 0) return ch;
          if (level >= 2 && i === 0) return ch;
          return '_';
        })
        .join(' '),
    )
    .join('   ');
}

function letterCount(answer: string) {
  return [...answer].filter((ch) => /[\p{L}\p{N}]/u.test(ch)).length;
}

export function Quiz({ questions, onComplete, color = 'var(--orange)', context = [] }: {
  questions: Question[]; onComplete: () => void; color?: string;
  /** textos narrados da aula/módulo, usados para montar dicas automáticas */
  context?: string[];
}) {
  const [qi, setQi] = useState(0);
  const q = questions[qi];
  const [sel, setSel] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'wrong' | 'right'>('idle');
  const [wrongs, setWrongs] = useState(0);
  const [wrongSet, setWrongSet] = useState<number[]>([]);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [help, setHelp] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [shake, setShake] = useState(0);
  const settings = settingsStore.use();
  const inputRef = useRef<HTMLInputElement>(null);
  const order = useMemo(() => (q.kind === 'choice' ? shuffle(q.options.length) : []), [qi]); // eslint-disable-line react-hooks/exhaustive-deps

  const say = (t: string) => {
    if (settings.audio) narrate([t], 0, settings, () => {}, () => {});
  };

  useEffect(() => {
    setSel(null);
    setText('');
    setStatus('idle');
    setWrongs(0);
    setWrongSet([]);
    setEliminated([]);
    setHelp(0);
    setRevealed(false);
    setHintOpen(false);
    if (q.kind === 'type') setTimeout(() => inputRef.current?.focus(), 50);
    if (!settings.audio) return;
    const ctl = narrate([q.prompt.split('\n')[0]], 0, settings, () => {}, () => {});
    return () => ctl.cancel();
  }, [qi]); // eslint-disable-line react-hooks/exhaustive-deps

  const check = () => {
    if (status === 'right') return;
    if (q.kind === 'choice' && sel === null) return;
    if (q.kind === 'type' && !text.trim()) return;
    const ok = q.kind === 'choice' ? sel === 0 : q.accept.some((a) => norm(a) === norm(text));
    if (ok) {
      setStatus('right');
      if (settings.audio) sfx('ok');
    } else {
      setStatus('wrong');
      setWrongs((w) => w + 1);
      setShake((s) => s + 1);
      if (q.kind === 'choice' && sel !== null) {
        setWrongSet((w) => [...w, sel]);
        setSel(null);
      }
      if (settings.audio) sfx('err');
    }
  };

  const reformulate = () => {
    if (help >= MAX_HELP) return;
    const level = help + 1;
    setHelp(level);
    if (q.kind === 'choice') {
      // elimina uma alternativa errada que ainda não foi tentada, deixando pelo menos 2 na tela
      const candidates = order.filter((oi) => oi !== 0 && !wrongSet.includes(oi) && !eliminated.includes(oi));
      if (candidates.length > 1) setEliminated((e) => [...e, candidates[0]]);
      if (level === 1) say(q.rephrase ?? q.hint ?? 'Eliminei uma alternativa errada.');
      else if (level === 3) say(`Pense assim: ${q.explain}`);
    } else {
      if (level === 1) say(q.rephrase ?? q.hint ?? `A resposta tem ${letterCount(q.accept[0])} letras.`);
    }
    inputRef.current?.focus();
  };

  const reveal = () => {
    setRevealed(true);
    setStatus('idle');
    if (q.kind === 'choice') say(`A resposta correta é: ${q.options[0]}. Selecione e verifique para continuar.`);
    else say(`A resposta é: ${q.accept[0]}. Digite para continuar.`);
    inputRef.current?.focus();
  };

  const fromLesson = useMemo(() => lessonHint(q, context), [q, context]);
  const hasHint = !!(q.hint || fromLesson);
  const openHint = () => {
    const next = !hintOpen;
    setHintOpen(next);
    if (next) say(q.hint ? `Dica: ${q.hint}` : `Lembre da aula: ${fromLesson}`);
    inputRef.current?.focus();
  };

  const next = () => {
    if (status !== 'right') return;
    if (qi < questions.length - 1) setQi(qi + 1);
    else {
      if (settings.audio) sfx('win');
      onComplete();
    }
  };

  const canReformulate = wrongs >= 1 && help < MAX_HELP && status !== 'right' && !revealed;
  const canReveal = wrongs >= ERRORS_TO_REVEAL && !revealed && status !== 'right';
  const remainingChoices = q.kind === 'choice' ? q.options.length - wrongSet.length - eliminated.length : 0;
  // na múltipla escolha, só faz sentido prometer "ver resposta" se ainda dá para errar até lá
  const revealReachable = q.kind === 'type' || remainingChoices - 1 >= ERRORS_TO_REVEAL - wrongs;

  return (
    <div className="quiz" style={{ ['--c' as string]: color }}>
      <div className="quiz-top">
        <span className="mono dim">exercício {qi + 1} de {questions.length}</span>
        <div className="quiz-dots">
          {questions.map((_, i) => (
            <span key={i} className={`qdot ${i < qi ? 'done' : i === qi ? 'cur' : ''}`} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={qi} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.25 }}>
          <motion.div key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.35 }}>
            <h3 className="quiz-prompt">{q.prompt}</h3>

            <AnimatePresence>
              {hintOpen && status !== 'right' && (
                <motion.div className="hint-box" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="help-head mono"><Icon name="bulb" size={14} /> dica</div>
                  {q.hint && <p>{q.hint}</p>}
                  {fromLesson && <p><span className="dim">Lembre da aula:</span> “{fromLesson}”</p>}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {help > 0 && status !== 'right' && (
                <motion.div className="help-box" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="help-head mono">
                    <Icon name="refresh" size={14} /> pergunta reformulada · ajuda {help}/{MAX_HELP}
                  </div>
                  {q.rephrase && <p>Em outras palavras: {q.rephrase}</p>}
                  {q.hint && !hintOpen && <p>Dica: {q.hint}</p>}
                  {q.kind === 'choice' ? (
                    <>
                      {eliminated.length > 0 && (
                        <p>
                          Eliminei {eliminated.length === 1 ? 'uma alternativa errada' : `${eliminated.length} alternativas erradas`}.{' '}
                          {remainingChoices <= 1 ? 'Só sobrou uma alternativa.' : `Restam ${remainingChoices} alternativas.`}
                        </p>
                      )}
                      {help >= 3 && <p>Pense assim: {q.explain}</p>}
                    </>
                  ) : (
                    <>
                      <p>A resposta tem {letterCount(q.accept[0])} {letterCount(q.accept[0]) === 1 ? 'caractere' : 'caracteres'}{q.accept[0].includes(' ') ? ` em ${q.accept[0].split(' ').length} palavras` : ''}:</p>
                      <div className="mask mono">{maskAnswer(q.accept[0], help)}</div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {q.kind === 'choice' ? (
              <div className="options">
                {order.map((oi, idx) => {
                  const isSel = sel === oi;
                  const wasWrong = wrongSet.includes(oi);
                  const elim = eliminated.includes(oi);
                  const right = status === 'right' && oi === 0;
                  const show = revealed && oi === 0 && status !== 'right';
                  return (
                    <button key={oi}
                      className={`option ${isSel ? 'sel' : ''} ${wasWrong ? 'wrong' : ''} ${elim ? 'elim' : ''} ${right ? 'right' : ''} ${show ? 'reveal' : ''}`}
                      disabled={status === 'right' || wasWrong || elim}
                      onClick={() => { setSel(oi); if (status === 'wrong') setStatus('idle'); }}>
                      <span className="opt-key mono">{String.fromCharCode(65 + idx)}</span>
                      <span>{q.options[oi]}</span>
                      {elim && <span className="mono small">eliminada</span>}
                      {show && <span className="mono small reveal-tag">resposta correta</span>}
                      {wasWrong && <Icon name="x" size={16} />}
                      {right && <Icon name="check" size={16} />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className={`terminal ${status}`}>
                <div className="terminal-bar"><i /><i /><i /><span className="mono dim small">{q.terminal ? 'terminal' : 'resposta'}</span></div>
                <div className="terminal-body">
                  <span className="mono prompt">{q.terminal ? '$' : '›'}</span>
                  <input ref={inputRef} className="mono" value={text} placeholder={q.placeholder}
                    disabled={status === 'right'} spellCheck={false} autoComplete="off"
                    onChange={(e) => { setText(e.target.value); if (status === 'wrong') setStatus('idle'); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); status === 'right' ? next() : check(); } }} />
                </div>
              </div>
            )}
          </motion.div>

          <div className="quiz-feedback">
            {status === 'wrong' && (
              <div className="fb fb-wrong">
                <Icon name="x" size={16} />
                <span>
                  Resposta incorreta ({wrongs} {wrongs === 1 ? 'erro' : 'erros'}). Tente de novo — você só avança acertando.
                  {canReformulate && ' Se quiser, use "Reformular".'}
                  {wrongs < ERRORS_TO_REVEAL && revealReachable && ` Com ${ERRORS_TO_REVEAL} erros, você pode ver a resposta.`}
                </span>
              </div>
            )}
            {revealed && status !== 'right' && (
              <div className="fb fb-reveal">
                <Icon name="check" size={16} />
                <span>
                  {q.kind === 'choice'
                    ? <>A resposta correta está marcada. Selecione e clique em Verificar para continuar.</>
                    : <>Resposta: <code className="mono">{q.accept[0]}</code>. Digite e clique em Verificar para continuar.</>}
                  <br /><span className="dim">{q.explain}</span>
                </span>
              </div>
            )}
            {status === 'right' && <div className="fb fb-right"><Icon name="check" size={16} /> <span>Correto! {q.explain}</span></div>}
          </div>

          <div className="quiz-actions">
            {status !== 'right' ? (
              <>
                {hasHint && (
                  <button className={`btn ghost hint-btn ${hintOpen ? 'on' : ''}`} onClick={openHint}>
                    <Icon name="bulb" size={16} /> {hintOpen ? 'Ocultar dica' : 'Dica'}
                  </button>
                )}
                {canReveal && (
                  <button className="btn ghost reveal-btn" onClick={reveal}>
                    <Icon name="check" size={16} /> Ver resposta
                  </button>
                )}
                {canReformulate && (
                  <button className="btn ghost" onClick={reformulate}>
                    <Icon name="refresh" size={16} /> Reformular <span className="mono small dim">{help}/{MAX_HELP}</span>
                  </button>
                )}
                <button className="btn primary" onClick={check} disabled={q.kind === 'choice' ? sel === null : !text.trim()}>Verificar</button>
              </>
            ) : (
              <button className="btn primary" onClick={next}>
                {qi < questions.length - 1 ? 'Próxima questão' : 'Concluir'} <Icon name="right" size={16} />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
