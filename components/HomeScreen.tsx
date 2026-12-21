"use client";

import { GROUP_NAME, GROUP_URL } from "@/lib/config";
import { GhostBtn, IconBtn, NeonBtn } from "./bits";
import type { VkUser } from "@/lib/vk";

export default function HomeScreen({
  onPlay,
  onRules,
  soundOn,
  onToggleSound,
  vkUser,
  vkEmbedded,
}: {
  onPlay: () => void;
  onRules: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  vkUser: VkUser | null;
  vkEmbedded: boolean;
}) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {/* звук */}
      <div className="flex justify-end">
        <IconBtn
          onClick={onToggleSound}
          aria-label={soundOn ? "Выключить звук" : "Включить звук"}
        >
          {soundOn ? "🔊" : "🔇"}
        </IconBtn>
      </div>

      {/* логотип */}
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/mascot.png`}
          alt="Неоновый крокодил — маскот игры"
          className="anim-float mb-2 h-40 w-40 rounded-3xl object-cover drop-shadow-[0_0_36px_rgba(168,85,247,0.5)]"
        />
        <h1 className="glow-text bg-gradient-to-r from-neon-violet via-neon-pink to-neon-cyan bg-clip-text px-2 font-display text-[2.55rem] leading-none font-extrabold tracking-wide text-transparent">
          КРОКОДИЛ
        </h1>
        <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-text-dim">
          Объясняй слова жестами, а команда угадывает наперегонки с таймером.
          Настолка в кармане для компании из группы ВКонтакте.
        </p>

        {/* приветствие пользователя ВК */}
        {vkUser && (
          <div className="glass anim-fade-up mt-5 flex items-center gap-3 rounded-full px-4 py-2">
            {vkUser.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vkUser.photo}
                alt=""
                className="h-8 w-8 rounded-full border border-white/20"
              />
            ) : null}
            <span className="text-sm font-semibold">
              Привет, {vkUser.firstName}!
            </span>
          </div>
        )}
        {vkEmbedded && !vkUser && (
          <div className="glass mt-5 rounded-full px-4 py-2 text-xs font-semibold text-neon-cyan">
            Открыто внутри ВКонтакте
          </div>
        )}
      </div>

      {/* кнопки */}
      <div className="anim-fade-up-2 space-y-3">
        <NeonBtn onClick={onPlay} className="py-5 text-xl">
          Играть
        </NeonBtn>
        <GhostBtn onClick={onRules}>Правила</GhostBtn>

        {GROUP_URL ? (
          <a
            href={GROUP_URL}
            target="_blank"
            rel="noreferrer"
            className="block pt-1 text-center text-sm font-semibold text-neon-cyan underline underline-offset-4"
          >
            {GROUP_NAME}
          </a>
        ) : (
          <p className="pt-1 text-center text-[13px] text-white/55">
            Работает как VK Mini App и как обычный сайт
          </p>
        )}
      </div>
    </div>
  );
}
