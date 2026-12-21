"use client";

import type { Team } from "@/lib/types";
import { TimerRing } from "./bits";

export default function PlayingScreen({
  team,
  timeLeft,
  duration,
  word,
  category,
  guessed,
  passed,
  onGuessed,
  onPass,
  onStop,
}: {
  team: Team;
  timeLeft: number;
  duration: number;
  word: string;
  category: string;
  guessed: number;
  passed: number;
  onGuessed: () => void;
  onPass: () => void;
  onStop: () => void;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      {/* чья очередь + стоп */}
      <div className="flex items-center justify-between">
        <span className="glass max-w-[70%] truncate rounded-full px-3 py-2 text-sm font-semibold">
          {team.emoji} {team.name}
        </span>
        <button
          type="button"
          onClick={onStop}
          className="rounded-full px-4 py-2 text-sm font-semibold text-text-dim underline underline-offset-4"
        >
          Завершить раунд
        </button>
      </div>

      {/* таймер */}
      <div className="mt-1 flex justify-center">
        <TimerRing timeLeft={timeLeft} total={duration} />
      </div>

      {/* статистика раунда */}
      <div className="mt-2 text-center text-sm font-semibold tabular-nums">
        <span className="text-neon-green">угадано: {guessed}</span>
        <span className="mx-2 text-text-dim">·</span>
        <span className="text-neon-red">пасы: {passed}</span>
      </div>

      {/* слово */}
      <div
        key={word}
        className="word-card anim-word-pop mt-3 flex flex-1 flex-col items-center justify-center rounded-3xl px-6 py-8 text-center"
      >
        <div className="text-xs font-bold tracking-[0.2em] text-text-dim uppercase">
          {category}
        </div>
        <div className="mt-3 font-display text-4xl leading-tight font-extrabold break-words sm:text-5xl">
          {word}
        </div>
        <div className="mt-4 text-xs text-text-dim">
          показывай жестами — без слов!
        </div>
      </div>

      {/* кнопки */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onPass}
          className="btn-ghost rounded-2xl border border-neon-red/30 bg-neon-red/10 py-6 text-neon-red"
        >
          <span className="font-display text-lg font-bold">Пас</span>
          <span className="mt-0.5 block text-xs font-semibold opacity-70">
            −1 очко
          </span>
        </button>
        <button
          type="button"
          onClick={onGuessed}
          className="rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-400 py-6 text-white shadow-[0_6px_24px_rgba(16,185,129,0.4)] transition-transform active:scale-95"
        >
          <span className="font-display text-lg font-bold">Угадали!</span>
          <span className="mt-0.5 block text-xs font-semibold opacity-80">
            +1 очко
          </span>
        </button>
      </div>
    </div>
  );
}
