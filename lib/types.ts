/** Общие типы игры */

export type Screen =
  | "home"
  | "setup"
  | "intro"
  | "playing"
  | "roundend"
  | "final";

export type WordStatus = "guessed" | "passed" | "skipped";

export interface RoundWord {
  word: string;
  category: string;
  status: WordStatus; // статус показа в текущем раунде
}

export interface Team {
  name: string;
  emoji: string;
  score: number;
  rounds: number; // сколько раундов сыграла команда
  history: RoundWord[]; // все слова за игру
}

export interface Settings {
  duration: number; // длительность раунда, сек
  target: number; // очков до победы
  categories: string[]; // выбранные категории слов
  sound: boolean;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  words: string[];
}
