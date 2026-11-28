import type { ComponentType } from 'react';

export type ChoiceQ = {
  kind: 'choice';
  prompt: string;
  /** A primeira opção é sempre a correta; a ordem é embaralhada na tela. */
  options: string[];
  explain: string;
  hint?: string;
  /** Pergunta reescrita com outras palavras, mostrada no botão Reformular. */
  rephrase?: string;
};

export type TypeQ = {
  kind: 'type';
  prompt: string;
  /** Respostas aceitas (comparação sem acento, maiúsculas ou espaços extras). */
  accept: string[];
  placeholder?: string;
  explain: string;
  hint?: string;
  /** Pergunta reescrita com outras palavras, mostrada no botão Reformular. */
  rephrase?: string;
  /** Mostra o campo como terminal/comando. */
  terminal?: boolean;
};

export type Question = ChoiceQ | TypeQ;

export type Step = { title: string; narration: string };

export type StageProps = { step: number };

export type Lesson = {
  steps: Step[];
  Stage: ComponentType<StageProps>;
  quiz: Question[];
  panelLabel: string;
};

export type LessonMeta = { id: string; title: string; desc: string; lesson?: Lesson };

export type Module = {
  id: string;
  code: string;
  title: string;
  tagline: string;
  color: string;
  lessons: LessonMeta[];
  challenge?: Question[];
};
