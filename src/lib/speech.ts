import { useEffect, useState } from 'react';

const synth: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined;

export function splitSentences(text: string): string[] {
  return (text.match(/[^.!?…]+[.!?…]+["”']?|[^.!?…]+$/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}

/** Tempo estimado de leitura/fala de uma frase (ms). */
export function estimateMs(sentence: string, rate: number) {
  const words = sentence.split(/\s+/).length;
  return (words * 60000) / (165 * rate) + 500;
}

function scoreVoice(v: SpeechSynthesisVoice) {
  let s = 0;
  if (/pt[-_]BR/i.test(v.lang)) s += 10;
  else if (/^pt/i.test(v.lang)) s += 4;
  if (/natural|online|neural/i.test(v.name)) s += 6;
  if (/google/i.test(v.name)) s += 4;
  if (/francisca|thalita|antonio/i.test(v.name)) s += 2;
  return s;
}

export function getPtVoices(): SpeechSynthesisVoice[] {
  if (!synth) return [];
  return synth
    .getVoices()
    .filter((v) => /^pt/i.test(v.lang))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

function pickVoice(uri: string) {
  const voices = getPtVoices();
  return voices.find((v) => v.voiceURI === uri) ?? voices[0];
}

export function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(getPtVoices);
  useEffect(() => {
    if (!synth) return;
    const f = () => setVoices(getPtVoices());
    synth.addEventListener('voiceschanged', f);
    f();
    return () => synth.removeEventListener('voiceschanged', f);
  }, []);
  return voices;
}

export type NarrateOpts = { audio: boolean; rate: number; voice: string };

/**
 * Narra uma lista de frases a partir de `start`. Com áudio desligado, avança
 * pelas frases no tempo estimado de leitura (modo texto).
 */
export function narrate(
  sentences: string[],
  start: number,
  opts: NarrateOpts,
  onSentence: (i: number) => void,
  onEnd: () => void,
) {
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const useAudio = opts.audio && !!synth;

  const run = (i: number) => {
    if (cancelled) return;
    if (i >= sentences.length) {
      onEnd();
      return;
    }
    onSentence(i);
    const est = estimateMs(sentences[i], opts.rate);
    if (useAudio) {
      let fired = false;
      const next = () => {
        if (fired || cancelled) return;
        fired = true;
        clearTimeout(timer);
        run(i + 1);
      };
      const u = new SpeechSynthesisUtterance(sentences[i]);
      u.lang = 'pt-BR';
      const v = pickVoice(opts.voice);
      if (v) u.voice = v;
      u.rate = opts.rate;
      u.onend = next;
      u.onerror = (e) => {
        if (e.error === 'interrupted' || e.error === 'canceled') return;
        next();
      };
      synth!.speak(u);
      // Rede de segurança: alguns navegadores não disparam onend.
      timer = setTimeout(next, est * 3 + 5000);
    } else {
      timer = setTimeout(() => run(i + 1), est);
    }
  };

  if (useAudio) synth!.cancel();
  timer = setTimeout(() => run(start), 90);

  return {
    cancel() {
      cancelled = true;
      clearTimeout(timer);
      if (useAudio) synth!.cancel();
    },
  };
}

export function stopSpeech() {
  synth?.cancel();
}

/** Efeitos sonoros curtos (acerto/erro) via WebAudio. */
let ctx: AudioContext | undefined;
export function sfx(kind: 'ok' | 'err' | 'win') {
  try {
    ctx ??= new AudioContext();
    const notes = kind === 'ok' ? [660, 990] : kind === 'win' ? [523, 659, 784, 1046] : [220, 160];
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = kind === 'err' ? 'sawtooth' : 'sine';
      o.frequency.value = f;
      const t0 = ctx!.currentTime + i * 0.11;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(kind === 'err' ? 0.06 : 0.12, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      o.connect(g).connect(ctx!.destination);
      o.start(t0);
      o.stop(t0 + 0.2);
    });
  } catch {
    /* sem áudio */
  }
}
