"use client";

import type { RoundWord, Team } from "@/lib/types";
import { plural } from "@/lib/plural";
import { GhostBtn, NeonBtn } from "./bits";

export default function RoundEndScreen({
  team,
  opponent,
  teams,
  roundWords,
  target,
  gameOver,
  onNext,
  onFinish,
}: {
  team: Team; // команда, которая только что играла
  opponent: Team; // кто ходит следующим
  teams: [Team, Team];
  roundWords: RoundWord[];
  target: number;
  gameOver: boolean;
  onNext: () => void;
  onFinish: () => void;
}) {
  const guessed = roundWords.filter((w) => w.status === "guessed");
  const passed = roundWords.filter((w) => w.status === "passed");
  const points = guessed.length - passed.length;
  const [a, b] = teams;

  return (
    <div className="flex min-h-[100dvh] flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <h1 className="anim-fade-up text-center font-display text-2xl font-extrabold">
        {points > 0 ? "Есть прогресс!" : points < 0 ? "Бывает и такое" : "Тишина в раунде"}
      </h1>
      <p className="anim-fade-up-1 mt-1 text-center text-sm text-text-dim">
        {team.emoji} «{team.name}»: {guessed.length}{" "}
        {plural(guessed.length, "слово", "слова", "слов")} угадано,{" "}
        {passed.length} {plural(passed.length, "пас", "паса", "пасов")}
      </p>

      <div className="mt-4 flex-1 space-y-4 overflow-y-auto">
        {/* слова раунда */}
        {roundWords.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {roundWords.map((w, i) => (
              <span
                key={`${w.word}-${i}`}
                className={
                  w.status === "guessed"
                    ? "rounded-full bg-neon-green/15 px-3 py-1.5 text-sm font-semibold text-neon-green"
                    : "rounded-full bg-white/5 px-3 py-1.5 text-sm text-text-dim line-through"
                }
              >
                {w.word}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-text-dim">
            Ни одно слово не показали — в следующий раз пойдёт веселее!
          </p>
        )}

        {/* табло */}
        <div className="glass anim-fade-up-2 rounded-2xl p-4">
          <div className="mb-3 text-center text-xs font-bold tracking-[0.18em] text-text-dim uppercase">
            Табло · до {target} очков
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="text-center">
              <div className="text-2xl">{a.emoji}</div>
              <div className="truncate text-sm font-semibold">{a.name}</div>
            </div>
            <div className="font-display text-3xl font-extrabold tabular-nums">
              {a.score} : {b.score}
            </div>
            <div className="text-center">
              <div className="text-2xl">{b.emoji}</div>
              <div className="truncate text-sm font-semibold">{b.name}</div>
            </div>
          </div>
          {/* прогресс-полоски */}
          <div className="mt-3 space-y-2">
            {teams.map((t) => (
              <div key={t.name} className="h-2 overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-neon-violet to-neon-cyan transition-all duration-700"
                  style={{ width: `${Math.min(100, Math.max(0, (t.score / target) * 100))}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* кнопки */}
      <div className="mt-4 space-y-3">
        {gameOver ? (
          <NeonBtn onClick={onNext} className="py-5 text-xl">
            Кто победил?
          </NeonBtn>
        ) : (
          <NeonBtn onClick={onNext} className="py-5 text-xl">
            Передать ход: {opponent.emoji} {opponent.name}
          </NeonBtn>
        )}
        <GhostBtn onClick={onFinish} className="py-2.5 text-sm text-text-dim">
          Завершить игру досрочно
        </GhostBtn>
      </div>
    </div>
  );
}
