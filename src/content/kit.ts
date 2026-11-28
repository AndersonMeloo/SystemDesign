import { createElement } from 'react';
import type { ChoiceQ, Lesson, LessonMeta, Question, StageProps, TypeQ } from '../data/types';
import { Scene, type FLink, type FNode, type FPacket, type SceneSpec } from '../viz/Scene';

export type S = { title: string; narration: string; scene: SceneSpec };

/** Monta uma aula a partir de etapas declarativas (texto + cena). */
export function lesson(panelLabel: string, steps: S[], quiz: Question[]): Lesson {
  const Stage = Object.assign(({ step }: StageProps) => createElement(Scene, { spec: steps[step].scene }), { specs: steps.map((s) => s.scene) });
  return { panelLabel, steps: steps.map(({ title, narration }) => ({ title, narration })), Stage, quiz };
}

export const meta = (id: string, title: string, desc: string, l: Lesson): LessonMeta => ({ id, title, desc, lesson: l });

/** Múltipla escolha: a PRIMEIRA opção é a correta (a tela embaralha). */
export const ch = (prompt: string, options: string[], explain: string, hint?: string): ChoiceQ =>
  ({ kind: 'choice', prompt, options, explain, hint });

/** Resposta digitada. */
export const ty = (prompt: string, accept: string[], explain: string, o: { hint?: string; placeholder?: string; terminal?: boolean } = {}): TypeQ =>
  ({ kind: 'type', prompt, accept, explain, ...o });

export const N = (id: string, x: number, y: number, label: string, o: Partial<FNode> = {}): FNode => ({ id, x, y, label, ...o });
export const L = (a: string, b: string, o: Partial<FLink> = {}): FLink => ({ a, b, ...o });
export const P = (a: string, b: string, t0: number, t1: number, o: Partial<FPacket> = {}): FPacket => ({ a, b, t: [t0, t1], ...o });
export const U = (id: string, x: number, y: number, label = '', o: Partial<FNode> = {}): FNode => ({ id, x, y, label, kind: 'user', ...o });
export const DB = (id: string, x: number, y: number, label: string, o: Partial<FNode> = {}): FNode => ({ id, x, y, label, kind: 'db', ...o });
export const C = (id: string, x: number, y: number, label: string, o: Partial<FNode> = {}): FNode => ({ id, x, y, label, kind: 'chip', ...o });
export const T = (id: string, x: number, y: number, label: string, o: Partial<FNode> = {}): FNode => ({ id, x, y, label, kind: 'text', ...o });
