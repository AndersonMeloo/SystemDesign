import { useSyncExternalStore } from 'react';

/** Pequeno store reativo persistido no localStorage. */
export function createStore<T extends object>(key: string, initial: T) {
  let state: T = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw) state = { ...initial, ...JSON.parse(raw) };
  } catch {
    /* sem storage: segue com o estado inicial */
  }
  const subs = new Set<() => void>();
  const get = () => state;
  const subscribe = (fn: () => void) => {
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  };
  const set = (patch: Partial<T> | ((s: T) => T)) => {
    state = typeof patch === 'function' ? patch(state) : { ...state, ...patch };
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* ignora */
    }
    subs.forEach((f) => f());
  };
  const use = () => useSyncExternalStore(subscribe, get);
  return { get, set, use };
}

export type Theme = 'dark' | 'light';
export type Settings = { audio: boolean; rate: number; voice: string; theme: Theme };
export const settingsStore = createStore<Settings>('sdlab-settings', { audio: true, rate: 1, voice: '', theme: 'light' });
// O site sempre abre no tema claro; o botão de tema vale só para a visita atual.
settingsStore.set({ theme: 'light' });

export type Progress = { lessons: Record<string, boolean>; modules: Record<string, boolean> };
export const progressStore = createStore<Progress>('sdlab-progress', { lessons: {}, modules: {} });

export const lessonKey = (moduleId: string, lessonId: string) => `${moduleId}/${lessonId}`;

export function completeLesson(moduleId: string, lessonId: string) {
  progressStore.set((s) => ({ ...s, lessons: { ...s.lessons, [lessonKey(moduleId, lessonId)]: true } }));
}
export function completeModule(moduleId: string) {
  progressStore.set((s) => ({ ...s, modules: { ...s.modules, [moduleId]: true } }));
}
export function resetProgress() {
  progressStore.set({ lessons: {}, modules: {} });
}
