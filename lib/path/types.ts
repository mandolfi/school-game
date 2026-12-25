import type { L } from "../math5/i18n.ts";
import type { Subject } from "../topics.ts";

export interface Step {
  id: string;
  subject: Subject;
  title: L;
  /** tipi di esercizio della tappa */
  types: string[];
  /** lezione breve: missione e regola da ricordare */
  mission?: L;
  remember?: L[];
  /** lezione portata da Mathe Teacher (id) */
  mt?: string;
  /** sfida di fine capitolo (trofeo): niente lezione */
  trophy?: boolean;
}
export interface Chapter { title: L; steps: Step[] }
export type SubjectPath = Partial<Record<Subject, Chapter[]>>;
