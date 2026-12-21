"use client";

import { useMemo, type ButtonHTMLAttributes, type ReactNode } from "react";

/* ---------- Кнопки ---------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

/** Главная неоновая кнопка */
export function NeonBtn({ children, className = "", ...rest }: BtnProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`btn-neon w-full rounded-2xl px-6 py-4 font-display text-lg font-bold text-white ${className}`}
    >
      {children}
    </button>
  );
}

/** Второстепенная кнопка */
export function GhostBtn({ children, className = "", ...rest }: BtnProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`btn-ghost w-full rounded-2xl px-5 py-3.5 font-semibold text-text-main ${className}`}
    >
      {children}
    </button>
  );
}

/** Круглая кнопка-иконка */
export function IconBtn({ children, className = "", ...rest }: BtnProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`btn-ghost flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl leading-none ${className}`}
    >
      {children}
    </button>
  );
}

/* ---------- Чипы выбора ---------- */

export function Chip({
  on,
  children,
  className = "",
  ...rest
}: BtnProps & { on: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      {...rest}
      className={`chip rounded-xl px-4 py-3 text-sm font-semibold ${
        on ? "chip-on text-white" : "text-text-dim"
      } ${className}`}
    >
      {children}
    </button>
  );
}

/* ---------- Таймер-кольцо ---------- */

export function TimerRing({
  timeLeft,
  total,
}: {
  timeLeft: number;
  total: number;
}) {
  const R = 84;
  const C = 2 * Math.PI * R;
  const frac = Math.max(0, Math.min(1, total > 0 ? timeLeft / total : 0));
  const critical = timeLeft <= 10 && timeLeft > 0;
  const color = critical
    ? "var(--red)"
    : timeLeft <= Math.ceil(total * 0.4)
      ? "var(--amber)"
      : "var(--cyan)";
  const glow = critical
    ? "drop-shadow(0 0 10px rgba(248,113,113,0.75))"
    : "drop-shadow(0 0 10px rgba(34,211,238,0.55))";

  return (
    <div className="relative h-40 w-40 sm:h-44 sm:w-44">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="10"
        />
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - frac)}
          style={{
            transition: "stroke-dashoffset 0.95s linear, stroke 0.3s ease",
            filter: glow,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={`font-display text-5xl font-extrabold tabular-nums ${
            critical ? "anim-critical text-neon-red" : "text-white"
          }`}
        >
          {timeLeft}
        </span>
      </div>
    </div>
  );
}

/* ---------- Конфетти ---------- */

/** Псевдослучайное число, одинаковое на сервере и клиенте */
function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const CONFETTI_COLORS = ["#a855f7", "#22d3ee", "#ec4899", "#34d399", "#fbbf24"];

export function Confetti({ count = 30 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: seeded(i + 1) * 100,
        delay: seeded(i + 50) * 2.4,
        dur: 2.8 + seeded(i + 100) * 2.4,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        w: 6 + seeded(i + 150) * 6,
        h: 12 + seeded(i + 200) * 8,
      })),
    [count]
  );
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.w,
            height: p.h,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- Заголовок раздела ---------- */

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2.5 text-xs font-bold tracking-[0.18em] text-text-dim uppercase">
      {children}
    </div>
  );
}
