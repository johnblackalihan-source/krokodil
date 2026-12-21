/**
 * Звуковой движок на Web Audio API — без аудиофайлов.
 * Все звуки синтезируются на лету. Первый вызов любого звука
 * должен происходить после жеста пользователя (требование мобильных браузеров).
 */

let ctx: AudioContext | null = null;
let muted = false;

/** Разблокировать аудио (вызывается по первому тапу) */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    // аудио недоступно — играем молча
  }
}

export function setMuted(value: boolean) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function beep(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.18,
  when = 0,
  freqEnd?: number
) {
  if (muted || !ctx) return;
  try {
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  } catch {
    // ignore
  }
}

/** Тик таймера (обычный) */
export function playTick() {
  beep(880, 0.06, "square", 0.07);
}

/** Тик таймера в последние 10 секунд */
export function playTickCritical() {
  beep(1250, 0.08, "square", 0.11);
}

/** Слово угадано — короткий восходящий перезвон */
export function playSuccess() {
  beep(523.25, 0.09, "triangle", 0.16);
  beep(659.25, 0.09, "triangle", 0.16, 0.07);
  beep(783.99, 0.14, "triangle", 0.18, 0.14);
}

/** Пас — нисходящий тон */
export function playPass() {
  beep(330, 0.12, "sawtooth", 0.08);
  beep(196, 0.18, "sawtooth", 0.08, 0.1);
}

/** Время вышло — низкий гудок */
export function playTimeUp() {
  beep(220, 0.5, "sawtooth", 0.14, 0, 110);
  beep(220, 0.5, "sawtooth", 0.12, 0.55, 110);
}

/** Нажатие кнопки */
export function playClick() {
  beep(600, 0.04, "sine", 0.1);
}

/** Фанфары победы */
export function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => beep(n, 0.16, "triangle", 0.16, i * 0.13));
  beep(1046.5, 0.5, "triangle", 0.14, 0.6);
  beep(1318.5, 0.6, "triangle", 0.12, 0.62);
}

/** Вибрация (если поддерживается) */
export function vibrate(pattern: number | number[]) {
  if (typeof navigator === "undefined") return;
  try {
    if ("vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    // ignore
  }
}
