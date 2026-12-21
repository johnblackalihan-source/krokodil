/**
 * Интеграция с ВКонтакте через официальный vk-bridge.
 * Игра работает и как обычный мобильный сайт, и как VK Mini App:
 * внутри ВК подхватываются имя и фото пользователя, а кнопка
 * «Поделиться» публикует результат на стену.
 *
 * Все вызовы моста ограничены по времени — вне ВК приложение
 * никогда не зависнет в ожидании ответа.
 */
import bridge from "@vkontakte/vk-bridge";

export interface VkUser {
  id: number;
  firstName: string;
  photo?: string;
}

/** Игра открыта внутри приложения ВКонтакте? */
export function isVkEmbedded(): boolean {
  try {
    return bridge.isEmbedded();
  } catch {
    return false;
  }
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("vk-bridge timeout")), ms)
    ),
  ]);
}

/** Инициализация Mini App — сообщаем ВК, что приложение запустилось */
export async function vkInit(): Promise<boolean> {
  if (!isVkEmbedded()) return false;
  try {
    await withTimeout(bridge.send("VKWebAppInit", {}), 3000);
    return true;
  } catch {
    return false;
  }
}

/** Получить имя и аватар пользователя ВК */
export async function vkGetUser(): Promise<VkUser | null> {
  if (!isVkEmbedded()) return null;
  try {
    const data = await withTimeout(
      bridge.send("VKWebAppGetUserInfo", {}),
      3000
    );
    return {
      id: data.id,
      firstName: data.first_name ?? "",
      photo: data.photo_200 || data.photo_100 || undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Поделиться результатом. В ВК — пост на стену, на обычном сайте —
 * системное «Поделиться», в крайнем случае — копирование в буфер.
 * Возвращает способ, которым поделились.
 */
export async function shareResult(text: string): Promise<"wall" | "native" | "clipboard"> {
  if (isVkEmbedded()) {
    try {
      await withTimeout(
        bridge.send("VKWebAppShowWallPostBox", {
          message: text,
        }),
        60000 // пользователь сам нажимает «Опубликовать»
      );
      return "wall";
    } catch {
      // пользователь закрыл окно или мост не сработал — пробуем дальше
    }
  }
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({ text });
      return "native";
    } catch {
      // отменено пользователем или не поддержано
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "clipboard";
  } catch {
    return "clipboard";
  }
}
