export interface GlossaryItem {
  term: string;
  definition: string;
  avoidConfusionWith?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
}

export interface RealWorldExample {
  title: string;
  situation: string;
  whatHappened: string;
  keyTakeaway: string;
}

export interface Lesson {
  slug: string;
  order: number;
  title: string;
  shortTitle: string;
  estimatedMinutes: number;
  summary: string;
  icon: string;
  sections: LessonSection[];
  realWorldExample: RealWorldExample;
  glossary: GlossaryItem[];
  quiz: [QuizQuestion, QuizQuestion, QuizQuestion];
}

export interface LessonProgress {
  completed: boolean;
  quizScore: number;
  quizTotal: number;
  completedAt?: string;
}

export interface UserProgressState {
  version: number;
  /** Reservado para vincular cuenta Firebase Auth en una versión futura */
  userId: string | null;
  currentLessonSlug: string | null;
  lessons: Record<string, LessonProgress>;
  completedScenarios: string[];
  updatedAt: string;
}
