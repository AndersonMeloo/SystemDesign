import { INITIALLY_UNLOCKED, MODULES } from '../data/modules';
import type { Module } from '../data/types';
import { lessonKey, progressStore, type Progress } from './store';

export const useProgress = progressStore.use;

export function isModuleUnlocked(p: Progress, m: Module) {
  const i = MODULES.indexOf(m);
  if (i < INITIALLY_UNLOCKED) return true;
  return !!p.modules[MODULES[i - 1].id];
}

export function isLessonDone(p: Progress, m: Module, lessonId: string) {
  return !!p.lessons[lessonKey(m.id, lessonId)];
}

export function isLessonUnlocked(p: Progress, m: Module, idx: number) {
  if (!isModuleUnlocked(p, m)) return false;
  if (idx === 0) return true;
  return isLessonDone(p, m, m.lessons[idx - 1].id);
}

export function lessonsDone(p: Progress, m: Module) {
  return m.lessons.filter((l) => isLessonDone(p, m, l.id)).length;
}

export function isChallengeUnlocked(p: Progress, m: Module) {
  return isModuleUnlocked(p, m) && m.lessons.every((l) => !!l.lesson && isLessonDone(p, m, l.id));
}
