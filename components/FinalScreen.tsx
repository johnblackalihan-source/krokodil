"use client";

import { useState } from "react";
import type { Team } from "@/lib/types";
import { plural } from "@/lib/plural";
import { Confetti, GhostBtn, NeonBtn } from "./bits";

export default function FinalScreen({
  teams,
  onRematch,
  onNewGame,
  onHome,
  onShare,
}: {
  teams: [Team, Team];
  onRematch: () => void;
  onNewGame: () => void;
  onHome: () => void;
  onShare: () => Promise<"wall" | "native" | "clipboard" | null>;
}) {
  const [a, b] = teams;
  const draw = a.score === b.score;
  const winner = a.score > b.score ? a : b;
  const [shareNote, setShareNote] = useState("");

  const handleShare = async () => {
    const how = await onShare();
    if (how === "clipboard") {
      setShareNote("Результат скопирован — вставьте куда угодно");
    } else if (how === null) {
      setShareNote("Не удалось поделиться");
    } else {
      setShareNote("");
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Confetti />

      {/* победа */}
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="anim-trophy text-8xl drop-shadow-[0_0_36px_rgba(251,191,36,0.6)]">
          {draw ? "🤝" : "🏆"}
        </div>
        {draw ? (
          <h1 className="anim-fade-up mt-4 font-display text-3xl font-extrabold">
            Ничья!
          </h1>
        ) : (
          <h1 className="anim-fade-up mt-4 font-display text-3xl font-extrabold">
            Победили {winner.emoji} «{winner.name}»
          </h1>
        )}

        <div className="anim-fade-up-1 glass mt-6 rounded-2xl px-8 py-5">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-2xl">{a.emoji}</div>
              <div className="text-xs font-semibold text-text-dim">
                {a.name}
              </div>
            </div>
            <div className="text-center">
              <div className="font-display text-4xl font-extrabold tabular-nums">
                {a.score} : {b.score}
              </div>
              <div className="text-xs font-semibold text-text-dim">очки</div>
            </div>
            <div className="text-center">
              <div className="text-2xl">{b.emoji}</div>
              <div className="text-xs font-semibold text-text-dim">
                {b.name}
              </div>
            </div>
          </div>
        </div>

        {/* слова за игру */}
        <div className="mt-6 w-full max-w-sm space-y-3">
          {teams.map((t) => {
            const guessedWords = t.history.filter(
              (w) => w.status === "guessed"
            );
            return (
              <div key={t.name} className="glass rounded-2xl p-3 text-left">
                <div className="text-xs font-bold text-text-dim">
                  {t.emoji} {t.name}: {guessedWords.length}{" "}
                  {plural(
                    guessedWords.length,
                    "слово",
                    "слова",
                    "слов"
                  )}{" "}
                  за игру
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {guessedWords.slice(0, 12).map((w, i) => (
                    <span
                      key={`${t.name}-${w.word}-${i}`}
                      className="rounded-full bg-neon-green/15 px-2.5 py-1 text-xs font-medium text-neon-green"
                    >
                      {w.word}
                    </span>
                  ))}
                  {guessedWords.length > 12 && (
                    <span className="px-1 py-1 text-xs text-text-dim">
                      и ещё {guessedWords.length - 12}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* кнопки */}
      <div className="space-y-3">
        <NeonBtn onClick={onRematch} className="py-5 text-xl">
          Реванш!
        </NeonBtn>
        <GhostBtn onClick={handleShare}>Поделиться результатом</GhostBtn>
        <div className="flex gap-3">
          <GhostBtn onClick={onNewGame} className="text-sm">
            Новая игра
          </GhostBtn>
          <GhostBtn onClick={onHome} className="text-sm">
            На главную
          </GhostBtn>
        </div>
        {shareNote && (
          <p className="text-center text-xs text-text-dim">{shareNote}</p>
        )}
      </div>
    </div>
  );
}
