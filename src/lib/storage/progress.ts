import type { LessonProgress, UserProgressState } from "@/types/course";

const STORAGE_KEY = "hctm_progress_v1";
const SESSION_KEY = "hctm_anon_session_v1";

export interface ProgressRepository {
  getState(): UserProgressState;
  setCurrentLesson(slug: string): UserProgressState;
  saveLessonQuizResult(slug: string, score: number, total: number): UserProgressState;
  markScenarioCompleted(scenarioId: string): UserProgressState;
  resetProgress(): UserProgressState;
  /** Preparado para futura migración de progreso anónimo a cuenta registrada */
  linkFutureAccount(userId: string): UserProgressState;
}

function createEmptyState(): UserProgressState {
  return {
    version: 1,
    userId: null,
    currentLessonSlug: "partes-basicas-del-carro",
    lessons: {},
    completedScenarios: [],
    updatedAt: new Date().toISOString(),
  };
}

class LocalStorageProgressRepository implements ProgressRepository {
  getState(): UserProgressState {
    if (typeof window === "undefined") {
      return createEmptyState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw) as Partial<UserProgressState>;
      return {
        ...createEmptyState(),
        ...parsed,
        lessons: parsed.lessons ?? {},
        completedScenarios: Array.isArray(parsed.completedScenarios)
          ? parsed.completedScenarios
          : [],
      };
    } catch {
      return createEmptyState();
    }
  }

  private persist(next: UserProgressState): UserProgressState {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
        window.dispatchEvent(new CustomEvent("hctm-progress-updated", { detail: stamped }));
      } catch {
        // Ignorar errores de cuota de localStorage en modo privado estricto
      }
    }
    return stamped;
  }

  setCurrentLesson(slug: string): UserProgressState {
    const current = this.getState();
    return this.persist({
      ...current,
      currentLessonSlug: slug,
    });
  }

  saveLessonQuizResult(slug: string, score: number, total: number): UserProgressState {
    const current = this.getState();
    const prev: LessonProgress | undefined = current.lessons[slug];
    const bestScore = prev ? Math.max(prev.quizScore, score) : score;
    const completed = bestScore >= Math.ceil(total * 0.66);

    return this.persist({
      ...current,
      currentLessonSlug: slug,
      lessons: {
        ...current.lessons,
        [slug]: {
          completed: prev?.completed || completed,
          quizScore: bestScore,
          quizTotal: total,
          completedAt: completed
            ? (prev?.completedAt ?? new Date().toISOString())
            : prev?.completedAt,
        },
      },
    });
  }

  markScenarioCompleted(scenarioId: string): UserProgressState {
    const current = this.getState();
    if (current.completedScenarios.includes(scenarioId)) {
      return current;
    }
    return this.persist({
      ...current,
      completedScenarios: [...current.completedScenarios, scenarioId],
    });
  }

  resetProgress(): UserProgressState {
    return this.persist(createEmptyState());
  }

  linkFutureAccount(userId: string): UserProgressState {
    const current = this.getState();
    return this.persist({
      ...current,
      userId,
    });
  }
}

export const progressRepository: ProgressRepository = new LocalStorageProgressRepository();

export function getOrCreateAnonSessionId(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return "ephemeral";
  }
}
