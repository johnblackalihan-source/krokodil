"use client";

import type { Team } from "@/lib/types";
import { NeonBtn } from "./bits";

export default function IntroScreen({
  team,
  opponent,
  roundNumber,
  target,
  onStart,
  onExit,
}: {
  team: Team;
  opponent: Team;
  roundNumber: number;
  target: number;
  onStart: () => void;
  onExit: () => void;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between text-sm text-text-dim">
        <span>Раунд {roundNumber}</span>
        <span>до {target} очков</span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="anim-float mb-4 text-8xl drop-shadow-[0_0_30px_rgba(168,85,247,0.5)]">
          {team.emoji}
        </div>
        <h1 className="anim-fade-up font-display text-3xl font-extrabold">
          Ход команды «{team.name}»
        </h1>
        <p className="anim-fade-up-1 mt-3 max-w-xs text-[15px] leading-relaxed text-text-dim">
          Выберите объясняющего и передайте ему телефон. Остальные — команда
          «{team.name}» — угадывают.
        </p>

        {/* мини-подсказки */}
        <ul className="anim-fade-up-2 mt-7 w-full max-w-xs space-y-2 text-left text-sm">
          <li className="glass rounded-xl px-4 py-3">
            <span className="mr-2 text-lg">🤐</span>
            Объясняй только жестами, мимикой и звуками
          </li>
          <li className="glass rounded-xl px-4 py-3">
            <span className="mr-2 text-lg">👍</span>
            Угадали — жми «Угадали», слово уходит в зачёт
          </li>
          <li className="glass rounded-xl px-4 py-3">
            <span className="mr-2 text-lg">⏭️</span>
            Не выходит — «Пас», но это −1 очко
          </li>
        </ul>
      </div>

      <div className="space-y-3">
        <NeonBtn onClick={onStart} className="py-5 text-xl">
          Я готов, поехали!
        </NeonBtn>
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={onExit}
            className="text-text-dim underline underline-offset-4"
          >
            Выйти в меню
          </button>
          <span className="text-text-dim">
            Счёт: {team.score} : {opponent.score}
          </span>
        </div>
      </div>
    </div>
  );
}
