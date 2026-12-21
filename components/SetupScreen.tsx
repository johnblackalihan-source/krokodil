"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/words";
import type { Settings } from "@/lib/types";
import { buildDeck } from "@/lib/words";
import { Chip, IconBtn, NeonBtn, SectionLabel } from "./bits";

export interface SetupDraft {
  names: [string, string];
  emojis: [string, string];
  duration: number;
  target: number;
  categories: string[];
}

export const EMOJI_POOL = [
  "🐼", "🦊", "🐯", "🐸", "🦄", "🐙",
  "🦖", "🐧", "🦉", "🐨", "🦁", "🐺",
];

const DURATIONS = [30, 60, 90, 120];
const TARGETS = [10, 15, 20, 25];

export default function SetupScreen({
  initial,
  onStart,
  onBack,
}: {
  initial: SetupDraft;
  onStart: (draft: SetupDraft) => void;
  onBack: () => void;
}) {
  const [draft, setDraft] = useState<SetupDraft>(initial);

  const upd = (patch: Partial<SetupDraft>) =>
    setDraft((d) => ({ ...d, ...patch }));

  const toggleCategory = (id: string) => {
    const has = draft.categories.includes(id);
    const next = has
      ? draft.categories.filter((c) => c !== id)
      : [...draft.categories, id];
    upd({ categories: next.length ? next : CATEGORIES.map((c) => c.id) });
  };

  const cycleEmoji = (idx: 0 | 1) => {
    const cur = EMOJI_POOL.indexOf(draft.emojis[idx]);
    const next = EMOJI_POOL[(cur + 1) % EMOJI_POOL.length];
    const emojis: [string, string] = [...draft.emojis] as [string, string];
    emojis[idx] = next;
    upd({ emojis });
  };

  const deckSize = buildDeck(draft.categories).length;

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* шапка */}
      <div className="flex items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
        <IconBtn onClick={onBack} aria-label="Назад">
          ←
        </IconBtn>
        <h1 className="font-display text-xl font-extrabold">Новая игра</h1>
      </div>

      {/* содержимое */}
      <div className="flex-1 space-y-6 overflow-y-auto px-5 pb-4">
        {/* команды */}
        <section className="anim-fade-up">
          <SectionLabel>Команды</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            {[0, 1].map((i) => (
              <div key={i} className="glass rounded-2xl p-3 text-center">
                <button
                  type="button"
                  onClick={() => cycleEmoji(i as 0 | 1)}
                  aria-label="Сменить талисман команды"
                  className="mb-1 text-4xl transition-transform active:scale-90"
                >
                  {draft.emojis[i]}
                </button>
                <input
                  value={draft.names[i]}
                  onChange={(e) => {
                    const names: [string, string] = [
                      ...draft.names,
                    ] as [string, string];
                    names[i] = e.target.value.slice(0, 16);
                    upd({ names });
                  }}
                  placeholder={`Команда ${i + 1}`}
                  aria-label={`Имя команды ${i + 1}`}
                  className="w-full rounded-xl border border-panel-border bg-white/5 px-3 py-2.5 text-center font-semibold text-white placeholder:text-text-dim focus:border-neon-violet focus:outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        {/* время */}
        <section className="anim-fade-up-1">
          <SectionLabel>Время раунда</SectionLabel>
          <div className="grid grid-cols-4 gap-2">
            {DURATIONS.map((d) => (
              <Chip
                key={d}
                on={draft.duration === d}
                onClick={() => upd({ duration: d })}
                className="px-2 whitespace-nowrap"
              >
                {d} сек
              </Chip>
            ))}
          </div>
        </section>

        {/* до скольки очков */}
        <section className="anim-fade-up-2">
          <SectionLabel>Играем до</SectionLabel>
          <div className="grid grid-cols-4 gap-2">
            {TARGETS.map((t) => (
              <Chip
                key={t}
                on={draft.target === t}
                onClick={() => upd({ target: t })}
                className="px-2 whitespace-nowrap"
              >
                {t} очк.
              </Chip>
            ))}
          </div>
        </section>

        {/* категории */}
        <section className="anim-fade-up-3">
          <SectionLabel>Категории слов</SectionLabel>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((c) => (
              <Chip
                key={c.id}
                on={draft.categories.includes(c.id)}
                onClick={() => toggleCategory(c.id)}
                className="flex items-center justify-between text-left"
              >
                <span>
                  {c.emoji} {c.name}
                </span>
                <span className="text-xs font-normal opacity-60">
                  {c.words.length}
                </span>
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-center text-xs text-text-dim">
            В колоде: {deckSize} слов
          </p>
        </section>
      </div>

      {/* низ */}
      <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <NeonBtn onClick={() => onStart(draft)} className="py-5 text-xl">
          Начать игру
        </NeonBtn>
      </div>
    </div>
  );
}

/** Дефолтные настройки новой игры (с учётом прошлых) */
export function defaultDraft(settings?: Settings): SetupDraft {
  return {
    names: ["Панды", "Лисицы"],
    emojis: ["🐼", "🦊"],
    duration: settings?.duration ?? 60,
    target: settings?.target ?? 15,
    categories: settings?.categories?.length
      ? settings.categories
      : CATEGORIES.map((c) => c.id),
  };
}
