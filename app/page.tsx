"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RoundWord, Team } from "@/lib/types";
import { buildDeck } from "@/lib/words";
import {
  playClick,
  playFanfare,
  playPass,
  playSuccess,
  playTick,
  playTickCritical,
  playTimeUp,
  setMuted,
  unlockAudio,
  vibrate,
} from "@/lib/sound";
import { isVkEmbedded, shareResult, vkGetUser, vkInit, type VkUser } from "@/lib/vk";
import type { Screen } from "@/lib/types";
import { GAME_TITLE } from "@/lib/config";
import HomeScreen from "@/components/HomeScreen";
import SetupScreen, { defaultDraft, type SetupDraft } from "@/components/SetupScreen";
import IntroScreen from "@/components/IntroScreen";
import PlayingScreen from "@/components/PlayingScreen";
import RoundEndScreen from "@/components/RoundEndScreen";
import FinalScreen from "@/components/FinalScreen";
import RulesModal from "@/components/RulesModal";

/* ---------- Сохраняемые предпочтения ---------- */

interface Prefs {
  duration: number;
  target: number;
  categories: string[];
  names: [string, string];
  emojis: [string, string];
  sound: boolean;
}

const DEFAULT_PREFS: Prefs = {
  duration: 60,
  target: 15,
  categories: [],
  names: ["Панды", "Лисицы"],
  emojis: ["🐼", "🦊"],
  sound: true,
};

const LS_KEY = "krokodil:prefs";

function loadPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const p = JSON.parse(raw) as Partial<Prefs>;
    return {
      ...DEFAULT_PREFS,
      ...p,
      categories:
        Array.isArray(p.categories) && p.categories.length
          ? p.categories
          : DEFAULT_PREFS.categories,
      names: Array.isArray(p.names) && p.names.length === 2
        ? [p.names[0], p.names[1]]
        : DEFAULT_PREFS.names,
      emojis: Array.isArray(p.emojis) && p.emojis.length === 2
        ? [p.emojis[0], p.emojis[1]]
        : DEFAULT_PREFS.emojis,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

/* ---------- Wake Lock: экран не гаснет во время раунда ---------- */

type WakeLock = { release: () => Promise<void> };

async function requestWakeLock(store: { current: WakeLock | null }) {
  try {
    const wl = (
      navigator as Navigator & {
        wakeLock?: { request: (t: "screen") => Promise<WakeLock> };
      }
    ).wakeLock;
    if (wl) store.current = await wl.request("screen");
  } catch {
    // не поддерживается — не страшно
  }
}

async function releaseWakeLock(store: { current: WakeLock | null }) {
  try {
    await store.current?.release();
  } catch {
    // ignore
  }
  store.current = null;
}

/* ---------- Игра ---------- */

export default function Game() {
  const [screen, setScreen] = useState<Screen>("home");
  const [showRules, setShowRules] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  const [teams, setTeams] = useState<[Team, Team]>([
    { name: "Панды", emoji: "🐼", score: 0, rounds: 0, history: [] },
    { name: "Лисицы", emoji: "🦊", score: 0, rounds: 0, history: [] },
  ]);
  const [currentTeam, setCurrentTeam] = useState(0);
  const [currentWord, setCurrentWord] = useState<{ word: string; category: string } | null>(null);
  const [roundWords, setRoundWords] = useState<RoundWord[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);

  const [vkUser, setVkUser] = useState<VkUser | null>(null);
  const [vkEmbedded, setVkEmbedded] = useState(false);

  const prefsRef = useRef(prefs);
  const deckRef = useRef<{ word: string; category: string }[]>([]);
  const deckIndexRef = useRef(0);
  const wakeLockRef = useRef<WakeLock | null>(null);
  const deadlineRef = useRef(0);
  const lastTickRef = useRef(-1);

  /* --- загрузка настроек и VK при старте --- */
  useEffect(() => {
    // localStorage — внешнее хранилище: читаем один раз при монтировании
    const loaded = loadPrefs();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefs(loaded);
    setMuted(!loaded.sound);

    const embedded = isVkEmbedded();
    setVkEmbedded(embedded);
    if (embedded) {
      vkInit()
        .then((ok) => (ok ? vkGetUser() : null))
        .then((user) => {
          if (user) setVkUser(user);
        })
        .catch(() => {});
    }

    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  const persistPrefs = (p: Prefs) => {
    setPrefs(p);
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(p));
    } catch {
      // приватный режим — играем без сохранения
    }
  };

  /* --- колода --- */
  const nextWord = useCallback((prevWord?: string) => {
    // если колода закончилась — перетасовываем заново
    if (deckIndexRef.current >= deckRef.current.length) {
      deckRef.current = buildDeck(prefsRef.current.categories);
      deckIndexRef.current = 0;
    }
    const idx = deckIndexRef.current;
    if (
      prevWord &&
      deckRef.current.length > 1 &&
      deckRef.current[idx]?.word === prevWord
    ) {
      const j = (idx + 1) % deckRef.current.length;
      [deckRef.current[idx], deckRef.current[j]] = [
        deckRef.current[j],
        deckRef.current[idx],
      ];
    }
    const w = deckRef.current[idx];
    if (w) {
      setCurrentWord(w);
      deckIndexRef.current = idx + 1;
    }
  }, []);

  /* --- завершение раунда (по таймеру или досрочно) --- */
  const endRound = useCallback(() => {
    releaseWakeLock(wakeLockRef);
    setTeams((prev) => {
      const next: [Team, Team] = [{ ...prev[0] }, { ...prev[1] }];
      const t = next[currentTeam];
      const points =
        roundWords.filter((w) => w.status === "guessed").length -
        roundWords.filter((w) => w.status === "passed").length;
      next[currentTeam] = {
        ...t,
        score: t.score + points,
        rounds: t.rounds + 1,
        history: [...t.history, ...roundWords],
      };
      return next;
    });
    setScreen("roundend");
  }, [currentTeam, roundWords]);

  /* --- таймер раунда: отсчёт от дедлайна, без дрейфа --- */
  useEffect(() => {
    if (screen !== "playing") return;
    lastTickRef.current = -1;
    const id = setInterval(() => {
      const left = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000)
      );
      if (left <= 0) {
        clearInterval(id);
        playTimeUp();
        vibrate([250, 100, 250]);
        endRound();
        return;
      }
      setTimeLeft(left);
      if (left !== lastTickRef.current) {
        lastTickRef.current = left;
        if (left <= 10) playTickCritical();
        else playTick();
      }
    }, 250);
    return () => clearInterval(id);
  }, [screen, endRound]);

  /* --- действия игрока --- */
  const handleGuessed = () => {
    if (!currentWord) return;
    playSuccess();
    vibrate(35);
    setRoundWords((prev) => [...prev, { ...currentWord, status: "guessed" }]);
    nextWord(currentWord.word);
  };

  const handlePass = () => {
    if (!currentWord) return;
    playPass();
    vibrate([30, 40, 30]);
    setRoundWords((prev) => [...prev, { ...currentWord, status: "passed" }]);
    nextWord(currentWord.word);
  };

  const beginRound = useCallback(() => {
    unlockAudio();
    playClick();
    setRoundWords([]);
    const duration = prefsRef.current.duration;
    deadlineRef.current = Date.now() + duration * 1000;
    setTimeLeft(duration);
    void requestWakeLock(wakeLockRef);
    nextWord();
    setScreen("playing");
  }, [nextWord]);

  /* --- переходы между экранами --- */
  const startGame = (draft: SetupDraft) => {
    const team = (i: 0 | 1): Team => ({
      name: draft.names[i].trim() || `Команда ${i + 1}`,
      emoji: draft.emojis[i],
      score: 0,
      rounds: 0,
      history: [],
    });
    setTeams([team(0), team(1)]);
    persistPrefs({
      duration: draft.duration,
      target: draft.target,
      categories: draft.categories,
      names: [draft.names[0].trim() || "Панды", draft.names[1].trim() || "Лисицы"],
      emojis: draft.emojis,
      sound: prefs.sound,
    });
    deckRef.current = buildDeck(draft.categories);
    deckIndexRef.current = 0;
    setCurrentWord(null);
    setCurrentTeam(0);
    playClick();
    setScreen("intro");
  };

  /** Игра окончена? Ходы равные и кто-то дошёл до цели. */
  const gameOver =
    screen === "roundend" &&
    teams[0].rounds === teams[1].rounds &&
    teams.some((t) => t.score >= prefs.target);

  const nextRound = () => {
    if (gameOver) {
      playFanfare();
      vibrate([120, 70, 120, 70, 260]);
      setScreen("final");
    } else {
      setCurrentTeam((c) => 1 - c);
      playClick();
      setScreen("intro");
    }
  };

  const finishNow = () => {
    releaseWakeLock(wakeLockRef);
    playFanfare();
    setScreen("final");
  };

  const rematch = () => {
    setTeams((prev) => {
      const reset: [Team, Team] = [
        { ...prev[0], score: 0, rounds: 0, history: [] },
        { ...prev[1], score: 0, rounds: 0, history: [] },
      ];
      return reset;
    });
    deckRef.current = buildDeck(prefsRef.current.categories);
    deckIndexRef.current = 0;
    setCurrentTeam(0);
    setCurrentWord(null);
    playClick();
    setScreen("intro");
  };

  const toggleSound = () => {
    const next = !prefs.sound;
    setMuted(!next);
    if (next) unlockAudio();
    persistPrefs({ ...prefs, sound: next });
    if (next) playClick();
  };

  const handleShare = async (): Promise<"wall" | "native" | "clipboard" | null> => {
    const [a, b] = teams;
    const draw = a.score === b.score;
    const winner = a.score >= b.score ? a : b;
    const text = draw
      ? `${GAME_TITLE}: ничья ${a.score}:${b.score} — «${a.name}» против «${b.name}». Разыграете победителя?`
      : `${GAME_TITLE}: «${winner.name}» победили со счётом ${a.score}:${b.score}! А ваша команда сможет лучше?`;
    try {
      return await shareResult(text);
    } catch {
      return null;
    }
  };

  /* --- черновик настроек для экрана «Новая игра» --- */
  const draftInitial = useMemo<SetupDraft>(
    () => ({
      names: prefs.names,
      emojis: prefs.emojis,
      duration: prefs.duration,
      target: prefs.target,
      categories: prefs.categories.length
        ? prefs.categories
        : defaultDraft().categories,
    }),
    [prefs]
  );

  const guessedCount = roundWords.filter((w) => w.status === "guessed").length;
  const passedCount = roundWords.filter((w) => w.status === "passed").length;
  const roundNumber = teams[0].rounds + teams[1].rounds + 1;
  const opponent = teams[1 - currentTeam];

  return (
    <main className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
      {screen === "home" && (
        <HomeScreen
          onPlay={() => {
            playClick();
            setScreen("setup");
          }}
          onRules={() => setShowRules(true)}
          soundOn={prefs.sound}
          onToggleSound={toggleSound}
          vkUser={vkUser}
          vkEmbedded={vkEmbedded}
        />
      )}

      {screen === "setup" && (
        <SetupScreen
          initial={draftInitial}
          onStart={startGame}
          onBack={() => setScreen("home")}
        />
      )}

      {screen === "intro" && (
        <IntroScreen
          team={teams[currentTeam]}
          opponent={opponent}
          roundNumber={roundNumber}
          target={prefs.target}
          onStart={beginRound}
          onExit={() => setScreen("home")}
        />
      )}

      {screen === "playing" && currentWord && (
        <PlayingScreen
          team={teams[currentTeam]}
          timeLeft={timeLeft}
          duration={prefs.duration}
          word={currentWord.word}
          category={currentWord.category}
          guessed={guessedCount}
          passed={passedCount}
          onGuessed={handleGuessed}
          onPass={handlePass}
          onStop={endRound}
        />
      )}

      {screen === "roundend" && (
        <RoundEndScreen
          team={teams[currentTeam]}
          opponent={opponent}
          teams={teams}
          roundWords={roundWords}
          target={prefs.target}
          gameOver={gameOver}
          onNext={nextRound}
          onFinish={finishNow}
        />
      )}

      {screen === "final" && (
        <FinalScreen
          teams={teams}
          onRematch={rematch}
          onNewGame={() => {
            playClick();
            setScreen("setup");
          }}
          onHome={() => setScreen("home")}
          onShare={handleShare}
        />
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </main>
  );
}
