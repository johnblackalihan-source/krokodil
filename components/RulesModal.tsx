"use client";

export default function RulesModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Правила игры"
      onClick={onClose}
    >
      <div
        className="glass anim-fade-up max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-t-3xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold">Правила</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="btn-ghost h-9 w-9 shrink-0 rounded-full text-lg leading-none"
          >
            ✕
          </button>
        </div>

        <ol className="space-y-3 text-[15px] leading-relaxed">
          <li className="glass rounded-xl p-3">
            <b className="text-neon-cyan">Команды.</b> Разделитесь на две
            команды. В каждом раунде одна команда объясняет, вторая — угадывает.
          </li>
          <li className="glass rounded-xl p-3">
            <b className="text-neon-cyan">Объяснение.</b> Объясняющий видит слово
            на телефоне и показывает его жестами, мимикой и звуками.
          </li>
          <li className="glass rounded-xl p-3">
            <b className="text-neon-cyan">Нельзя.</b> Произносить слово и
            однокоренные, показывать по буквам, «петь» слово и указывать на
            предметы в комнате.
          </li>
          <li className="glass rounded-xl p-3">
            <b className="text-neon-cyan">Очки.</b> Угадали — жмите{" "}
            <b className="text-neon-green">«Угадали» (+1)</b>. Совсем не
            выходит — <b className="text-neon-red">«Пас» (−1)</b>.
          </li>
          <li className="glass rounded-xl p-3">
            <b className="text-neon-cyan">Победа.</b> Игра идёт до выбранного
            числа очков. У соперника всегда есть право последнего хода.
          </li>
        </ol>

        <p className="mt-4 text-center text-xs text-text-dim">
          Тот самый «Крокодил», только в телефоне
        </p>
      </div>
    </div>
  );
}
