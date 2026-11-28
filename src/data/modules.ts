import type { Module } from './types';
import { sd01Challenge, sd01Lessons } from '../content/sd01';
import { sd02Challenge, sd02Lessons } from '../content/sd02';
import { sd03Challenge, sd03Lessons } from '../content/sd03';
import { sd04Challenge, sd04Lessons } from '../content/sd04';
import { sd05Challenge, sd05Lessons } from '../content/sd05';
import { sd06Challenge, sd06Lessons } from '../content/sd06';
import { sd07Challenge, sd07Lessons } from '../content/sd07';
import { sd08Challenge, sd08Lessons } from '../content/sd08';
import { sd09Challenge, sd09Lessons } from '../content/sd09';
import { sd10Challenge, sd10Lessons } from '../content/sd10';
import { sd11Challenge, sd11Lessons } from '../content/sd11';
import { sd12Challenge, sd12Lessons } from '../content/sd12';
import { sd13Challenge, sd13Lessons } from '../content/sd13';
import { sd14Challenge, sd14Lessons } from '../content/sd14';
import { sd15Challenge, sd15Lessons } from '../content/sd15';
import { sd16Challenge, sd16Lessons } from '../content/sd16';
import { sd17Challenge, sd17Lessons } from '../content/sd17';

const C = {
  orange: '#ff6a2b',
  purple: '#9b7bff',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#f5b83d',
  pink: '#f472b6',
  cyan: '#38bdf8',
};

export const MODULES: Module[] = [
  { id: 'sd01', code: 'SD01', title: 'Intro', tagline: 'O ponto de partida', color: C.orange, lessons: sd01Lessons, challenge: sd01Challenge },
  { id: 'sd02', code: 'SD02', title: 'Bancos de Dados (SQL)', tagline: 'Onde e como a informação vive', color: C.blue, lessons: sd02Lessons, challenge: sd02Challenge },
  { id: 'sd03', code: 'SD03', title: 'NoSQL', tagline: 'Modelos além do relacional', color: C.yellow, lessons: sd03Lessons, challenge: sd03Challenge },
  { id: 'sd04', code: 'SD04', title: 'Queues (Filas)', tagline: 'Trabalho fora da requisição', color: C.purple, lessons: sd04Lessons, challenge: sd04Challenge },
  { id: 'sd05', code: 'SD05', title: 'Load Balancers', tagline: 'Dividir a carga', color: C.green, lessons: sd05Lessons, challenge: sd05Challenge },
  { id: 'sd06', code: 'SD06', title: 'API Gateway', tagline: 'A porta de entrada', color: C.cyan, lessons: sd06Lessons, challenge: sd06Challenge },
  { id: 'sd07', code: 'SD07', title: 'Networking', tagline: 'Como os sistemas conversam', color: C.blue, lessons: sd07Lessons, challenge: sd07Challenge },
  { id: 'sd08', code: 'SD08', title: 'Auth', tagline: 'Quem é e o que pode fazer', color: C.pink, lessons: sd08Lessons, challenge: sd08Challenge },
  { id: 'sd09', code: 'SD09', title: 'DNS', tagline: 'Do nome ao servidor', color: C.green, lessons: sd09Lessons, challenge: sd09Challenge },
  { id: 'sd10', code: 'SD10', title: 'Sequencer', tagline: 'Identificadores únicos', color: C.yellow, lessons: sd10Lessons, challenge: sd10Challenge },
  { id: 'sd11', code: 'SD11', title: 'Blob Store', tagline: 'Arquivos grandes', color: C.cyan, lessons: sd11Lessons, challenge: sd11Challenge },
  { id: 'sd12', code: 'SD12', title: 'Cache', tagline: 'Respostas mais rápidas', color: C.orange, lessons: sd12Lessons, challenge: sd12Challenge },
  { id: 'sd13', code: 'SD13', title: 'CDN', tagline: 'Conteúdo perto do usuário', color: C.blue, lessons: sd13Lessons, challenge: sd13Challenge },
  { id: 'sd14', code: 'SD14', title: 'Conceitos Adicionais e Padrões de Arquitetura', tagline: 'O repertório de arquitetura', color: C.purple, lessons: sd14Lessons, challenge: sd14Challenge },
  { id: 'sd15', code: 'SD15', title: 'Microserviços e Monolitos', tagline: 'Um bloco ou vários serviços', color: C.green, lessons: sd15Lessons, challenge: sd15Challenge },
  { id: 'sd16', code: 'SD16', title: 'Requisitos e Estimativas', tagline: 'Do que o sistema precisa', color: C.yellow, lessons: sd16Lessons, challenge: sd16Challenge },
  { id: 'sd17', code: 'SD17', title: 'Deploys e Escalabilidade', tagline: 'Colocar no ar e crescer', color: C.pink, lessons: sd17Lessons, challenge: sd17Challenge },
];

/** Todos os módulos ficam liberados desde o início (dentro de cada módulo, as aulas seguem em sequência). */
export const INITIALLY_UNLOCKED = 17;

export const findModule = (id: string) => MODULES.find((m) => m.id === id);
export const hasContent = (m: Module) => m.lessons.some((x) => x.lesson);
